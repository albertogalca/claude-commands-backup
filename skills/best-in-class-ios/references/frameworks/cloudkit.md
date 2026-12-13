# CloudKit

> Book 4, iOS Technologies and Frameworks, pp. 1055-1078. Use when: syncing data across a user's Apple devices, sharing data between users, or understanding CloudKit vocabulary before using CKSyncEngine.

## Core idea
CloudKit is likely the best sync choice for most iOS apps: free-ish at scale (no public database pricing found), private by design (you cannot read a user's private DB; values can be encrypted), a strong dashboard, built-in sharing, and transferable on app acquisition. Its barrier is a large vocabulary and many moving parts, so learn the pieces first. The server is always the source of truth.

## Guidance
### Vocabulary
- Account status: `CKAccountStatus` (`couldNotDetermine`, `available`, `restricted`, `noAccount`, `temporarilyUnavailable`). Need `.available` to sync the private DB. `try await CKContainer.default().accountStatus()`.
- Container (`CKContainer`): the umbrella only your app (or apps you share it with, like App Groups) operates in.
- Databases (`CKDatabase`): public (everyone, no per-user scoping; default zone only), private (user's iCloud; any number of zones), shared (someone else's private data shared with you; zones come from the share, you cannot create them).
- Zones (`CKRecordZone`): logical groupings. Whole zones can be deleted, shared and fetched selectively. Public and shared DBs cannot have app-created zones.
- Records (`CKRecord`): like a table row, modeled on your business models. Use your model's existing identifier as `recordName`.
- `CKRecord.ID`: `recordName` (the unique "what") plus `zoneID` (the "where").
- Change token (`CKServerChangeToken`): "up to date from here". Cache it and pass it to fetches; pass `nil` for "give me everything".
- Operations (`CKOperation`) are the real workhorses (configurable per-record blocks, error handling, quality of service). `CKDatabase` convenience calls are for one-offs; newer async `modifyRecords`-style APIs are simpler but less configurable.
- Subscriptions (near real-time, within seconds, delivered as silent pushes needing no user permission): `CKDatabaseSubscription`, `CKRecordZoneSubscription`, `CKQuerySubscription` (better for public DB).

### Architecture flow
Container, check account, pick database, zones, records, change via operations/async APIs, react via subscriptions, fetch changes using the server change token.

### Which subscription
- Use `CKDatabaseSubscription` for most apps: it vends custom-zone changes and shared-database changes, which zone and query subscriptions cannot.
- Flow: subscribe to private and shared DB changes, get changed zones from the DB subscription, pass them to `CKFetchRecordZoneChangesOperation`.

### Sharing
- Enable `CKSharingSupported` in Info.plist.
- Hierarchical: set children's parent (`record.setParent(parent)`), share the root record. Used by Reminders, Notes, iCloud Drive.
- Zone-based: `CKShare(recordZoneID:)` shares a whole zone. Used by HomeKit Secure Video, HomePod multiuser.
- Cannot mix both in one zone.
- `CKReference(record:action: .deleteSelf)` cascades deletes; useful even when not sharing.
- `CKShare` holds owner, participants (`CKShare.Participant`) and permissions (read-only supported). Owner CRUD happens in their private DB, participants in their shared DB.
- `UICloudSharingController(share:container:)` is the turnkey UI; wrap it in a `UIViewControllerRepresentable` for SwiftUI. Set `availablePermissions`, delegate (`itemTitle`, `failedToSaveShareWithError`).
- Accepting: `windowScene(_:userDidAcceptCloudKitShareWith:)` then `CKAcceptSharesOperation` (in SwiftUI use `UIApplicationDelegateAdaptor`).
- Custom UI: `container.shareParticipant(forEmailAddress:)`, set permission, `share.addParticipant`, save in private DB; receiver uses `container.shareMetadata(for:)` then `container.accept(_:)`.

### Practical tips
- Development schemas auto-create from saved records. Deploy the schema to Production in the CloudKit dashboard, or every production operation errors. No app update required.
- Default quality of service is `.utility` and can take up to seven days; set `operation.qualityOfService = .userInitiated` if things are slow on good networks.
- Observe `Notification.Name.CKAccountChanged` and check status at startup; only start syncing on a good status. `temporarilyUnavailable` means the user must finish iCloud setup in Settings; show a hint.
- `container.userRecordID()` gives a stable per-user identifier across devices without syncing data (useful for light preferences).
- Core Data alternative: `NSPersistentCloudKitContainer` (author did not cover it).
- Do not treat sync as backup: still offer local export (see the "Getting Data In and Out" chapter of the UX book).
- For deep samples: Apple's CloudKit GitHub samples; the author's open-source Spend Stack `SSCloudKitManager`.

## APIs and code
```swift
let record = CKRecord(recordType: "Person", recordID: .init(recordName: person.id))
let op = CKModifyRecordsOperation(recordsToSave: [record], recordIDsToDelete: nil)
op.qualityOfService = .userInitiated
database.add(op)
```
Silent push handling: `CKNotification(fromRemoteNotificationDictionary:)`, switch on `notificationType` (`.query`, `.recordZone`, `.database`), then `completionHandler(.newData)`.

## Pitfalls
- Forgetting to deploy the schema to production.
- Syncing without checking account status.
- Using record zone subscription while supporting sharing.
- Expecting immediate sync from queued operations on `.utility` QoS.
- Treating CloudKit as backup.

## Checklist
- [ ] Account status checked at launch and on `CKAccountChanged`.
- [ ] Record names equal model identifiers.
- [ ] Change token cached and reused (nil only for full resync).
- [ ] `CKDatabaseSubscription` on private and shared DBs if sharing is supported.
- [ ] Production schema deployed.
- [ ] Parent/child relationships use `setParent` or `CKReference` with delete action.
- [ ] Share acceptance handled in scene/app delegate.
- [ ] Conflicts reconciled with the server as truth; local export offered.
