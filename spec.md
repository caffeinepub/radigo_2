# Specification

## Summary
**Goal:** Open captain registration to all genders, fix the KYC "actor not found" error, and ensure the "prefer women captain" feature remains available only to female riders.

**Planned changes:**
- Remove the women-only gender restriction from the `registerCaptain` backend function and `CaptainProfile` type so Male, Female, and Other are all accepted without any gender-based block.
- Update the `CaptainRegister.tsx` form to remove women-only copy/labels, add Male/Female/Other gender options, and remove any frontend validation that blocks male users.
- Fix the "actor not found" error on KYC submission by ensuring the authenticated actor is fully initialized before the mutation fires; show a loading/connecting state if not yet ready.
- Verify that `useRegisterCaptain` in `useQueries.ts` uses the authenticated (non-anonymous) actor and that the actor reference is not stale.
- Hide the "Prefer women captain only" toggle on `RiderBooking.tsx` from Male and Other-gender riders; show it only to Female riders.
- Ensure the backend captain-matching logic still correctly filters to Female captains when `preferWomenCaptain` is true.
- Update `Landing.tsx` and any other pages with "women only" captain copy to reflect that all genders are welcome as captains, while still highlighting the female-captain safety option for women riders.

**User-visible outcome:** Male and female users can both register as captains without errors. The KYC submission no longer shows an "actor not found" error. Female riders still see and can use the "prefer women captain" option, while male and other-gender riders do not. All public-facing copy accurately reflects that captains of any gender are welcome.
