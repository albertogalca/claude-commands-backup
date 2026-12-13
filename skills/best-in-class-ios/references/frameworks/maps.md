# Maps

> Book 4, iOS Technologies and Frameworks, pp. 1188-1204. Use when: adding maps, markers, search results, Look Around, user location or styles with MapKit in SwiftUI or UIKit; passing App Review on map attribution.

## Core idea
MapKit powers maps on every Apple platform. iOS 17's SwiftUI `Map` has a result-builder API that embodies progressive disclosure: a few lines give a full map, and more power appears as you explore. UIKit uses `MKMapView`.

## Guidance
- Check whether MapKit can place things for you before hand-building annotations: `MapStyle.standard(pointsOfInterest:)` can show categories (parking, cafes, restaurants, gas stations, EV chargers, hospitals, parks, museums, and many more) out of the box. Searched POIs also get customized markers automatically (parking shows a blue "P").
- Map styles: UIKit has default and muted emphasis (muted when the map is ancillary). SwiftUI `MapStyle`: `.standard` (vibrant), `.imagery` (satellite), `.hybrid` (imagery plus roads and labels); standard accepts `elevation`, `emphasis`, `pointsOfInterest`, `showsTraffic`.
- Selection: `Map(selection: $selection)` binding to any `Hashable`; matches marker types, or tag content explicitly with `.tag()` for mixed marker types.
- Built-in map controls are plain SwiftUI views usable anywhere.
- Much logic (`MKMapItem`, `MKLocalSearch`) is shared between SwiftUI and UIKit.

## APIs and code
```swift
Map(selection: $selection) {
    Marker("Apple Park", coordinate: .applePark)
    ForEach(parking, id: \.self) { Marker(item: $0) }
    UserAnnotation()
}
.mapStyle(.standard(elevation: .realistic, emphasis: .muted,
                    pointsOfInterest: .including([.parking]), showsTraffic: true))
.mapControls {
    MapCompass(); MapScaleView(anchorEdge: .leading)
    MapUserLocationButton(); MapPitchToggle()
}
```
Search:
```swift
let request = MKLocalSearch.Request()
request.naturalLanguageQuery = "Parking Spots"
request.resultTypes = .pointOfInterest
request.region = MKCoordinateRegion(center: .applePark, span: span)
let response = try? await MKLocalSearch(request: request).start()
parking = response?.mapItems ?? []
```
UIKit basics: `MKMapView`, `MKPointAnnotation`, `addAnnotation`.
Look Around: `MKLookAroundSceneRequest(mapItem:)` then `try? await req.scene` into `@State var look: MKLookAroundScene?`; show `LookAroundPreview(scene: $look).frame(height: 100).clipShape(RoundedRectangle(cornerRadius: 22))`. It fills whatever size you give it and expands to full immersive on tap. Clear `look` to nil before fetching a new one.
User location: `UserAnnotation()` inside `Map`; remember it does not auto-center, so add `MapUserLocationButton`.

## Pitfalls
- Hiding the Apple Maps logo and legal link causes App Review rejection. It auto-shows when the map view is 200x100 or smaller; otherwise leave about 7 points of padding at the sides and about 10 vertically so it is not covered. You need not highlight it, only not hide it.
- Expecting `UserAnnotation` alone to focus the map on the user.
- Marker types not matching the selection type.

## Checklist
- [ ] Map uses the iOS 17 `Map` builder API (SwiftUI) or `MKMapView` (UIKit).
- [ ] POIs via `MapStyle` considered before custom annotations.
- [ ] Selection binding types match markers or use `.tag`.
- [ ] Controls (compass, scale, user location, pitch) provided where useful.
- [ ] Look Around offered when the selected item supports it.
- [ ] Apple Maps logo and legal link visible with required padding.
- [ ] Location permission handled when showing user location.
