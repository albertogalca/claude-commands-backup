# CKSyncEngine

> Book 4, iOS Technologies and Frameworks, pp. 1078-1102 (the TOC calls the chapter "Engine"). Use when: implementing CloudKit sync in a private or shared database on iOS 17+.

## Core idea
`CKSyncEngine` (iOS 17+) is a high-level layer over CloudKit that makes sync declarative: you tell it what changed locally and react to what arrives. It manages change tokens, push subscriptions, and operation scheduling. Apple uses it (Freeform, and per the author possibly others), so it is battle tested. Prefer it over raw CloudKit for private-data sync.

## Guidance
### What it does for you / what you do
- Engine: tracks queued local changes, sends them when conditions are favorable, reacts to changes from other devices.
- You: create the engine early (app launch), adopt `CKSyncEngineDelegate`, queue changes, supply records on send, apply incoming changes, persist state, create your zone, and map models to records.

### Rules and tips
- Setup: `CKSyncEngine.Configuration(database:stateSerialization:delegate:)`. Database must be private or shared, never default zone or public.
- Create your own custom zone (engine does not) on every device the first time, ideally in `.accountChange` (also fired when the engine starts, e.g. sign in): `state.add(pendingDatabaseChanges: [.saveZone(CKRecordZone(zoneName: ...))])`.
- Default zone and public database are unsupported (may throw or fail silently).
- Queue changes: `engine.state.add(pendingRecordZoneChanges: [.saveRecord(id)])` for creates and edits; `.deleteRecord(id)` for deletes. Deletion is explicit, the engine never infers it.
- Queuing does not sync now. Timing is heuristic (battery, network, activity). For pull-to-refresh or a settings "sync now": `try await engine.fetchChanges()` / `sendChanges()`.
- Persist `.stateUpdate` serialization durably (UserDefaults, file, keychain). Without it the engine refetches the entire zone each launch. This is also how delta sync works.
- Record IDs: `recordName` equals your model identifier so server and local match.
- Use `record.encryptedValues["key"]` for personal, non-queryable data (names, toggles, notes): encrypted at rest on Apple servers, no extra setup. Normal `record["key"]` for queryable fields.
- Handle `.accountChange`: on sign-out/switch, clear caches and state, tear down and reinitialize the engine.
- Server is the source of truth; keep local data hydrated from it.
- Mapping design: the author embeds the `CKRecord` in the model, archiving system fields (`record.encodeSystemFields(with:)` via `NSKeyedArchiver` with secure coding) so cold starts avoid refetches and updates flow naturally. Cost: model becomes CloudKit-aware. If you do this: update record fields before sending, handle nil records for new unsynced objects, archive with secure coding. How tightly to couple local cache and sync code (delegate, notifications, weak refs) is an architecture choice.

## APIs and code
```swift
let config = CKSyncEngine.Configuration(
    database: container.privateCloudDatabase,
    stateSerialization: cachedState,   // CKSyncEngine.State.Serialization?
    delegate: self)
let engine = CKSyncEngine(config)
```
Send side:
```swift
func nextRecordZoneChangeBatch(_ context: CKSyncEngine.SendChangesContext,
                               syncEngine: CKSyncEngine) async -> CKSyncEngine.RecordZoneChangeBatch? {
    let pending = syncEngine.state.pendingRecordZoneChanges.filter { context.options.scope.contains($0) }
    return await CKSyncEngine.RecordZoneChangeBatch(pendingChanges: pending) { recordID in
        guard let model = store.model(for: recordID.recordName) else {
            syncEngine.state.remove(pendingRecordZoneChanges: [.saveRecord(recordID)])
            return nil
        }
        model.updateCKRecord()
        return model.syncRecord
    }
}
```
Receive side:
```swift
func handleEvent(_ event: CKSyncEngine.Event, syncEngine: CKSyncEngine) async {
    switch event {
    case .stateUpdate(let u): persist(u.stateSerialization)
    case .fetchedRecordZoneChanges(let c): apply(c.modifications, c.deletions)
    case .accountChange(let c): handleAccountChange(c)   // create zone on .signIn
    default: break
    }
}
```
Other events: `.fetchedDatabaseChanges`, `.sentRecordZoneChanges`, `.sentDatabaseChanges`, `.willFetchChanges`, `.didFetchChanges`, `.willSendChanges`, `.didSendChanges`, `.willFetchRecordZoneChanges`, `.didFetchRecordZoneChanges`. Include `@unknown default`.

Sample structure (a `Park` model with `syncRecord`, a local store that queues saves/deletes, and an actor-based `ParkSyncEngine`) keeps persistence, model, and sync as three parts. The book's sample caches via `NSKeyedArchiver` in UserDefaults; note that this is simplistic for real apps.

## Pitfalls
- Not creating the zone (nothing syncs).
- Not persisting state serialization (full refetch every launch).
- Expecting immediate sync after queuing.
- Forgetting to queue `.deleteRecord`; deletes will not propagate.
- Using public DB or default zone.
- Ignoring `.accountChange` sign-outs (leaks previous account's data).
- Mutating `syncRecord` fields but not calling the update step before send.

## Checklist
- [ ] iOS 17+ target; engine created at launch with persisted state.
- [ ] Custom zone created on account change/sign in.
- [ ] Every create/edit/delete queues a pending change.
- [ ] `nextRecordZoneChangeBatch` removes pending changes whose model no longer exists.
- [ ] Incoming modifications and deletions applied to the local store and persisted.
- [ ] `.stateUpdate` saved durably.
- [ ] Sensitive fields use `encryptedValues`.
- [ ] Account changes reset local state.
- [ ] Manual `fetchChanges`/`sendChanges` offered where useful.
