# GPS Dashboard — Laravel Integration & Live Deployment

আপডেট: ৩০ সেপ্টেম্বর ২০২৬ | Frontend: pphlTransportReact | Backend: PeoplesTransportLaravel

## ১. কী ঠিক করা হয়েছে

আগে React /finder-api/vehicles call করত, যা local Vite proxy দিয়ে Finder-এ যেত। Live website http://transport.ciphercall.dev:8003/ Windows Apache দিয়ে static React build serve করে। Live /finder-api/vehicles-এ JSON-এর বদলে homepage HTML ফেরত পাওয়া গেছে।

এখন flow: React GPS dashboard → existing Laravel API /api/v2/finder/... → Finder API। Vite Finder proxy বাদ দেওয়া হয়েছে। GPS-এর জন্য frontend Apache-এ নতুন reverse proxy দরকার নেই। এই নির্দেশনা আগের document-এর /finder-api Apache proxy উদাহরণকে প্রতিস্থাপন করছে।

Frontend app login token Laravel-এ পাঠায়। Laravel JWT ও GPS permission যাচাই করে server-side Finder token দিয়ে data আনে। Finder token browser-এ যায় না।

## ২. নতুন routes

| Method | Laravel route | Finder upstream |
| --- | --- | --- |
| GET | /api/v2/finder/vehicles | /api/v3/vehicles |
| POST | /api/v2/finder/vehicles/location | /api/v3/vehicles/location |
| POST | /api/v2/finder/vehicles/data | /api/v3/vehicles/data |

Finder upstream host: https://dev.findergpstracking.com। Provider আলাদা host দিলে Laravel FINDER_API_BASE_URL-এ সঠিক HTTPS base URL দিন।

Location body: {"asset_ids":["<asset-id>"]}। History body: {"asset_id":"<asset-id>","start_time":"2026-09-30 00:00:00","end_time":"2026-09-30 23:59:59"}। সময় UTC, format YYYY-MM-DD HH:mm:ss।

## ৩. Live update: সহজ ৬টি ধাপ

### ধাপ ১ — Backend changes deploy করুন

PeoplesTransportLaravel project-এর নিচের files deploy করুন:

- app/Http/Controllers/Api/FinderController.php — নতুন controller।
- routes/api.php — JWT-protected group-এর মধ্যে তিনটি Finder route। অন্য চলমান route changes preserve করুন।
- config/services.php — finder token ও base URL config।

এই feature-এর জন্য নতুন Composer package বা database migration প্রয়োজন নেই। Local composer.lock/package-lock.json-এর আগে থেকে থাকা পরিবর্তন Finder integration-এর অংশ নয়।

### ধাপ ২ — Live Laravel .env-এ secret দিন

React-এর .env নয়; live Laravel project root-এর .env-এ সেট করুন:

```dotenv
FINDER_API_BASE_URL=https://dev.findergpstracking.com/api/v3
FINDER_API_TOKEN=YOUR_REAL_FINDER_TOKEN
```

YOUR_REAL_FINDER_TOKEN placeholder; real token server administrator বসাবেন। Document, Git, public directory অথবা frontend VITE_ variable-এ token দেবেন না। Existing live .env replace করবেন না—শুধু প্রয়োজনীয় keys যোগ বা update করুন।

Local Laravel .env-এ বর্তমান token সেট করা হয়েছে, কিন্তু .env Git-এ যায় না। তাই live server-এ আলাদাভাবে সেট করা বাধ্যতামূলক। পুরোনো frontend .env.local-এর Finder token নতুন frontend ব্যবহার করে না।

### ধাপ ৩ — Laravel configuration reload করুন

Live Laravel project directory-তে terminal/CMD থেকে চালান:

```bat
php artisan config:clear
php artisan route:clear
php artisan config:cache
php artisan route:list --path=api/v2/finder
```

শেষ command-এ তিনটি route দেখা উচিত। এই পরিবর্তনের জন্য route:cache চালানো বাধ্যতামূলক নয়। প্রয়োজন হলে Apache/PHP worker restart করুন, বিশেষ করে পুরোনো PHP code OPcache-এ থেকে গেলে।

Windows PHP-তে cURL/OpenSSL ও trusted CA certificates সক্রিয় থাকতে হবে এবং server থেকে Finder HTTPS port 443-এ সংযোগ হতে হবে। TLS error হলে certificate/CA setup ঠিক করুন; SSL verification বন্ধ করবেন না।

### ধাপ ৪ — GPS permission নিশ্চিত করুন

Admin ও Super Admin access পাবে। অন্য user-এর role-এ gpsDashboard.read permission থাকতে হবে। Existing role/permission management দিয়ে সেট করুন। Permission না থাকলে backend 403 gps_forbidden দেবে—এটি token failure নয়।

### ধাপ ৫ — Frontend build করে deploy করুন

GPS এখন bank listসহ ERP-এর অন্য API-র একই VITE_API_BASE_URL ব্যবহার করে। Existing working backend address অকারণে পরিবর্তন করবেন না। Code-এর fallback https://transport.ciphercall.dev; build environment-এ VITE_API_BASE_URL থাকলে সেটিই ব্যবহৃত হবে।

যদি live Laravel সত্যিই https://transport.ciphercall.dev-এ থাকে, frontend build environment-এর উদাহরণ:

```dotenv
VITE_API_BASE_URL=https://transport.ciphercall.dev
```

Value-তে /api/v2 যোগ করবেন না; service নিজে ওই path যোগ করে। Frontend HTTPS হলে HTTPS backend URL ব্যবহার করুন। VITE_API_BASE_URL build-time setting—বদলালে rebuild করতে হবে।

```bat
npm run build
```

Project-এর existing build command version metadata bump করে। Generated dist-এর contents existing port 8003 website-এর DocumentRoot-এ deploy করুন। Backend আগে deploy করুন, frontend পরে; সব hashed assets ও নতুন index.html একসঙ্গে দিন। Browser hard refresh করুন।

### ধাপ ৬ — Browser দিয়ে যাচাই করুন

Login করে GPS dashboard খুলুন। DevTools → Network-এ request URL নতুন backend origin-এর /api/v2/finder/vehicles হতে হবে। পুরোনো port 8003 /finder-api/... দেখা গেলে browser বা deployment-এ পুরোনো build আছে।

- Vehicle list-এ authorized request 200 JSON ও data array পাবে।
- Vehicle select করলে POST /vehicles/location সফল হবে।
- History/date select করলে POST /vehicles/data সফল হবে।
- Request-এ ERP login Bearer token থাকবে; Finder token থাকবে না।
- Token ছাড়া সরাসরি backend URL খুললে 401 পাওয়া প্রত্যাশিত।

## ৪. Error হলে কী দেখবেন

| Response/code | করণীয় |
| --- | --- |
| 200 + HTML / পুরোনো /finder-api request | পুরোনো frontend build, ভুল API base URL বা SPA fallback পরীক্ষা করুন। |
| 404 নতুন /api/v2/finder route-এ | Backend deploy, route:clear এবং actual backend origin যাচাই করুন। |
| 401 | ERP login token missing/expired; আবার login করুন। |
| 403 gps_forbidden | User role-এ gpsDashboard.read দিন বা admin account দিয়ে যাচাই করুন। |
| 503 finder_not_configured | Live Laravel .env-এ token ও HTTPS base URL সেট করে config cache refresh করুন। |
| 502 finder_auth_failed | Finder token/permission যাচাই করুন; এটি ERP logout ঘটাবে না। |
| 504 finder_connection_failed | Server outbound HTTPS, DNS, CA certificate ও Finder availability দেখুন। |
| 429 | Request rate limit; কিছুক্ষণ পরে retry করুন। |
| 422 | asset_ids, asset_id বা UTC date/time input সঠিক কি না দেখুন। |
| 502 finder_invalid_response / finder_upstream_error | Upstream endpoint, provider response ও availability যাচাই করুন। |

## ৫. কী কী যাচাই করা হয়েছে

- Laravel: ১০টি test, ৩৪টি assertion পাস—authentication, permission, token isolation, validation, empty data, upstream errors ও connection failure। Test requests mocked; production data পরিবর্তন হয়নি।
- Frontend GPS/service: ২৫টি test পাস—mapping, cancellation, ERP token forwarding, upstream auth error-এ session বজায় রাখা এবং dashboard regression।
- Production frontend build সফল। Existing project warnings আছে; build blocking error নেই।
- Local Laravel configuration দিয়ে real Finder vehicle-list request: 200 OK, ২৬টি vehicle, expected data array। Vehicle details বা token document/log output-এ প্রকাশ করা হয়নি।
- Live server-এ এই changes deploy করা হয়নি। Live PHP network/certificate configuration এবং live .env access এখানে যাচাই করা হয়নি। তাই ধাপ ৬-এর deployment check করতে হবে।

## ৬. Code locations ও scope

Frontend: src/services/VtsFinder.js; src/services/VtsFinder.test.js; src/pages/gps-dashboard/components/FinderTracking.jsx; GPS translations; vite.config.js; .env.example।

Backend: app/Http/Controllers/Api/FinderController.php; routes/api.php; config/services.php; .env.example; tests/Feature/FinderApiTest.php।

নতুন bank-list work, existing backend lockfile changes ও unrelated user changes এই fix-এর অংশ নয়। কোনো live write, database migration, Git commit বা push এই কাজের অংশ হিসেবে করা হয়নি।

Reference: Laravel HTTP client — https://laravel.com/docs/10.x/http-client

Reference: Vite server proxy — https://vite.dev/config/server-options#server-proxy
