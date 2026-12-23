# CostWatch

## Screenshot
![Dashboard](screenshots/costwatch-dashboard.png)

## AI development experience (Code0)
1. Backend planning: Code0 produced a plan. I found it had misread "detection"
   because PLAN.md was empty.
2. Plan correction: I restated the rules. I then asked for the missing server.js,
   detection service and tests, and to keep service name casing.
3. Backend generation: Code0 wrote the models, routes, detection logic and tests
   until the free daily limit was reached.

I then used other AI tools to fix bugs (dashboard route, CSV upload, Jest and
MongoDB driver clash) and to build the React frontend. I verified the result with
13 passing tests, a frontend build and the demo data.

## Known limitations
- No authentication
- No live cloud billing integration; costs are entered through CSV or the API
- CSV parsing does not support quoted commas
- The local dev database loses data when stopped
