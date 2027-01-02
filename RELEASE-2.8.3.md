# Cadence 2.8.3 · Three new courses

Each course has four semesters of twelve lessons. Existing lesson IDs 0–431 and book slots 0–12 remain unchanged. Course and book access are independently managed in Admin. The existing 24 teacher jury slots remain unchanged.

| Course | Course ID | Lesson IDs | Books slot | Expected PDF pages |
| --- | --- | --- | --- | --- |
| Ukulele | 9 | 432–479 | 13 | 50 |
| Alto Saxophone | 10 | 480–527 | 14 | 49 |
| Recorder | 11 | 528–575 | 15 | 33 |

## Release checks and dependencies

| Path | Verified behavior |
| --- | --- |
| ensemble.js → catalog.js memberLibrary → public/index.html | Course permissions filter lesson content before delivery. |
| public/stringclass.js practiceCourse → readPage → functions/api/books.js onRequest | Each page link uses its course slot. Existing reader handles PDFs. Server checks book access. |
| public/cloud.js courseBookSlot and editionPages | Both upload forms recognize the supplied filenames and check page count. |
| public/sync.js → workspace.js workspace and learningReport → portal.js | New IDs use the same per-account progress records and teacher reports. |
| access.js savePermissions | Accepts courses through 11 and books through 15. |

No D1 migrations, new secrets, or R2 binding changes. Deploy the Worker and assets together. Owner uploads the matching editions in Books. Verify restricted student access and page turns on a physical iPad after upload.

For rollback, redeploy the build from 879eedb275cdf0594f81d936ed0b3ff53b4692cd. Keep D1 and R2 data intact. Older code cannot display the new records. Avoid editing student permissions during rollback so new course selections are retained.
