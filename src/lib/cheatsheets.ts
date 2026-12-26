/**
 * Free cheat sheets offered on Instagram ("comment KEYWORD and we DM it to you").
 * Each one has a stable anchor on /free/ (e.g. /free/#terminal), which is the link the DM sends.
 * Images live in public/free/<id>.jpg.
 */
/** One row of a sheet: [term, explanation, example]. Shown as text under the image so search engines can read it. */
export type CheatSheetItem = readonly [term: string, text: string, example: string];
export type CheatSheet = { id: string; keyword: string; title: string; summary: string; tags: string; /** The rows are steps to follow in order. */ ordered?: boolean; items: readonly CheatSheetItem[] };

const cheatSheetList: Omit<CheatSheet, "items">[] = [
  { id: "terminal", keyword: "TERMINAL", title: "۱۰ دستور ترمینال که هر روز لازمت می‌شه", summary: "pwd، ls، cd، mkdir، grep و بقیه، با یک مثال کوتاه برای هرکدام.", tags: "Linux · Mac · Git Bash" },
  { id: "http", keyword: "HTTP", title: "۱۰ کد وضعیت HTTP", summary: "از 200 و 201 تا 401، 403، 404 و 500؛ هرکدام یعنی چه و کی برمی‌گردد.", tags: "API · وب" },
  { id: "code", keyword: "CODE", title: "جستجوی دودویی در ۸ خط", summary: "Binary Search قدم‌به‌قدم، و چرا برای یک میلیون عنصر فقط حدود ۲۰ قدم لازم است.", tags: "الگوریتم · O(log n)" },
  { id: "net", keyword: "NET", title: "اینترنت مثل فرودگاه", summary: "DNS، IP، TCP، HTTPS و CDN با یک تشبیه ساده؛ از تایپ آدرس تا باز شدن سایت.", tags: "شبکه · وب" },
  { id: "api", keyword: "API", title: "API مثل گارسون", summary: "Request، Endpoint، Method، Header و Response؛ همه در یک رستوران.", tags: "REST · JSON" },
  { id: "db", keyword: "DB", title: "SQL یا NoSQL؟", summary: "کی جدول و کی سند؛ رابطه، تراکنش، مقیاس و قانون طلایی انتخاب.", tags: "دیتابیس" },
  { id: "sql", keyword: "SQL", title: "چیت‌شیت JOIN", summary: "INNER، LEFT، RIGHT، FULL، CROSS و SELF JOIN با مثال کوئری.", tags: "SQL" },
  { id: "roadmap", keyword: "ROADMAP", title: "رودمپ فرانت‌اند، از صفر تا اولین کار", summary: "۱۰ مرحله، جمعاً حدود ۷ ماه با روزی ۲ ساعت. از مرحله‌ی ۱ شروع کن و آخر هر مرحله یک پروژه‌ی کوچک بساز.", ordered: true, tags: "مسیر یادگیری" },
  { id: "oop", keyword: "OOP", title: "۱۰ مفهوم OOP با یک ماشین", summary: "کلاس، شیء، وراثت، کپسوله‌سازی، چندریختی و بقیه، با یک ماشین.", tags: "برنامه‌نویسی شیءگرا" },
  { id: "loop", keyword: "LOOP", title: "۴ الگوی ستاره با یک حلقه", summary: "مثلث، مربع توخالی، لوزی و ضربدر؛ فقط شرط داخل حلقه عوض می‌شود.", tags: "Python · حلقه" },
  { id: "git", keyword: "GIT", title: "۱۰ دستور Git روی گراف کامیت", summary: "commit، branch، merge، rebase، cherry-pick، revert، reset و بقیه، روی گراف.", tags: "Git · GitHub" },
  { id: "ds", keyword: "DS", title: "۸ ساختار داده با یک رستوران", summary: "Array، Stack، Queue، Hash Map، Set، Linked List، Tree و Graph در آشپزخانه.", tags: "ساختار داده" },
  { id: "py", keyword: "PY", title: "رشته‌ها در پایتون", summary: "len، upper، strip، split، join، replace، find، f-string و برعکس کردن رشته، هرکدام با یک مثال.", tags: "Python" },
  { id: "vscode", keyword: "VSCODE", title: "VS Code سریع‌تر", summary: "۷ اکستنشن که وقت می‌خرد (Prettier، ESLint، GitLens و…) و ۳ میان‌بر کاربردی.", tags: "ابزار · ادیتور" },
  { id: "job", keyword: "JOB", title: "۱۰ سؤال مصاحبه‌ی جونیور فرانت", summary: "let و const، == و ===، Box Model، Closure، Promise و بقیه، با جواب کوتاه.", tags: "مصاحبه · JavaScript" },
  { id: "regex", keyword: "REGEX", title: "چیت‌شیت Regex", summary: "ده علامت پرکاربرد، به‌همراه الگوی چک کردن شماره‌ی موبایل ایران.", tags: "Regex · اعتبارسنجی" },
  { id: "docker", keyword: "DOCKER", title: "Docker مثل ظرف غذا", summary: "Dockerfile، Image و Container، و ده دستوری که هر روز لازم می‌شود.", tags: "Docker · DevOps" },
  { id: "flex", keyword: "FLEX", title: "چیت‌شیت Flexbox", summary: "وسط‌چین کردن و چیدمان با justify-content، align-items، gap و flex: 1.", tags: "CSS" },
];

/** The text of each sheet, as drawn in public/free/<id>.jpg. */
const sheetItems: Record<string, readonly CheatSheetItem[]> = {
 "terminal": [
  [
   "pwd",
   "کجام؟ مسیر فعلی",
   "pwd"
  ],
  [
   "ls",
   "لیست فایل‌ها",
   "ls -la"
  ],
  [
   "cd",
   "رفتن به پوشه",
   "cd projects"
  ],
  [
   "mkdir",
   "ساخت پوشه",
   "mkdir app"
  ],
  [
   "touch",
   "ساخت فایل",
   "touch index.html"
  ],
  [
   "cp",
   "کپی",
   "cp a.txt b.txt"
  ],
  [
   "mv",
   "جابه‌جا / تغییر نام",
   "mv old.js new.js"
  ],
  [
   "rm",
   "پاک کردن (برگشت نداره!)",
   "rm -r build"
  ],
  [
   "cat",
   "نمایش محتوا",
   "cat .env.example"
  ],
  [
   "grep",
   "جستجو داخل فایل‌ها",
   "grep -r \"TODO\" ."
  ]
 ],
 "http": [
  [
   "200",
   "OK — همه چی درسته",
   "GET /users"
  ],
  [
   "201",
   "Created — ساخته شد",
   "POST /users"
  ],
  [
   "204",
   "No Content — موفق، بدون جواب",
   "DELETE /users/7"
  ],
  [
   "301",
   "Moved — آدرس دائمی عوض شده",
   "Location: /new"
  ],
  [
   "304",
   "Not Modified — از کش بخون",
   "If-None-Match"
  ],
  [
   "400",
   "Bad Request — ورودی خرابه",
   "{ \"email\": 12 }"
  ],
  [
   "401",
   "لاگین نکردی",
   "missing token"
  ],
  [
   "403",
   "لاگینی ولی اجازه نداری",
   "role: user"
  ],
  [
   "404",
   "پیدا نشد",
   "/userz"
  ],
  [
   "500",
   "سرور ترکید 💥",
   "try / catch?"
  ]
 ],
 "code": [
  [
   "۱",
   "لیست باید مرتب باشه",
   "arr.sort()"
  ],
  [
   "۲",
   "دو اشاره‌گر: اول و آخر",
   "lo, hi = 0, len(a)-1"
  ],
  [
   "۳",
   "تا وقتی بازه خالی نشده",
   "while lo <= hi:"
  ],
  [
   "۴",
   "وسط رو پیدا کن",
   "mid = (lo+hi)//2"
  ],
  [
   "۵",
   "پیدا شد؟ تمام",
   "if a[mid]==x: return mid"
  ],
  [
   "۶",
   "کوچیک‌تره؟ برو راست",
   "if a[mid]<x: lo = mid+1"
  ],
  [
   "۷",
   "بزرگ‌تره؟ برو چپ",
   "else: hi = mid-1"
  ],
  [
   "۸",
   "نبود",
   "return -1"
  ],
  [
   "⚡",
   "۱ میلیون عنصر",
   "≈ 20 steps"
  ],
  [
   "🆚",
   "جستجوی خطی",
   "1,000,000 steps"
  ]
 ],
 "net": [
  [
   "URL",
   "بلیت: مقصدت کجاست",
   "limestack.dev"
  ],
  [
   "DNS",
   "باجه‌ی اطلاعات: آدرس فرودگاه",
   "→ 76.76.21.21"
  ],
  [
   "IP",
   "کد فرودگاه مقصد",
   "IPv4 / IPv6"
  ],
  [
   "TCP",
   "پرواز رزرو شد (handshake)",
   "SYN → ACK"
  ],
  [
   "HTTPS",
   "بازرسی امنیتی 🔒",
   "TLS"
  ],
  [
   "Packet",
   "چمدون‌های جدا جدا",
   "chunks"
  ],
  [
   "Router",
   "برج مراقبت: مسیریابی",
   "hops"
  ],
  [
   "CDN",
   "فرودگاه نزدیک‌تر",
   "edge cache"
  ],
  [
   "Server",
   "هتل مقصد",
   "nginx / node"
  ],
  [
   "Response",
   "برگشت با سوغاتی 🎁",
   "HTML · CSS · JS"
  ]
 ],
 "api": [
  [
   "Client",
   "مشتری (اپ تو)",
   "fetch()"
  ],
  [
   "Request",
   "سفارش",
   "GET /menu"
  ],
  [
   "Endpoint",
   "آیتم منو",
   "/api/orders"
  ],
  [
   "Method",
   "نوع سفارش",
   "GET POST PUT DELETE"
  ],
  [
   "Header",
   "یادداشت کنار سفارش",
   "Authorization"
  ],
  [
   "Body",
   "جزئیات سفارش",
   "{ \"pizza\": 2 }"
  ],
  [
   "Server",
   "آشپزخونه",
   "backend"
  ],
  [
   "Response",
   "غذا رسید",
   "200 + JSON"
  ],
  [
   "API Key",
   "کارت عضویت رستوران",
   "x-api-key"
  ],
  [
   "Rate limit",
   "حداکثر سفارش در دقیقه",
   "429"
  ]
 ],
 "db": [
  [
   "SQL",
   "جدول با ستون ثابت",
   "PostgreSQL · MySQL"
  ],
  [
   "NoSQL",
   "سند/JSON منعطف",
   "MongoDB · Firebase"
  ],
  [
   "رابطه",
   "SQL: عالی با JOIN",
   "orders ⟷ users"
  ],
  [
   "اسکیما",
   "NoSQL: آزاد، بدون مهاجرت",
   "{ any: field }"
  ],
  [
   "تراکنش",
   "SQL: پول، بانک، انبار",
   "ACID"
  ],
  [
   "سرعت توسعه",
   "NoSQL: MVP سریع",
   "prototype"
  ],
  [
   "مقیاس",
   "NoSQL: افقی راحت‌تر",
   "sharding"
  ],
  [
   "گزارش",
   "SQL: کوئری پیچیده",
   "GROUP BY"
  ],
  [
   "قانون طلایی",
   "شک داری؟ SQL",
   "Postgres"
  ],
  [
   "ترکیبی",
   "هر دو با هم",
   "SQL + Redis"
  ]
 ],
 "sql": [
  [
   "INNER",
   "فقط مشترک‌ها",
   "A JOIN B ON …"
  ],
  [
   "LEFT",
   "همه‌ی A + مشترک",
   "A LEFT JOIN B"
  ],
  [
   "RIGHT",
   "همه‌ی B + مشترک",
   "A RIGHT JOIN B"
  ],
  [
   "FULL",
   "همه از هر دو",
   "FULL OUTER JOIN"
  ],
  [
   "CROSS",
   "هر سطر با هر سطر",
   "A CROSS JOIN B"
  ],
  [
   "SELF",
   "جدول با خودش",
   "emp e JOIN emp m"
  ],
  [
   "ON",
   "شرط اتصال",
   "ON a.id = b.a_id"
  ],
  [
   "NULL",
   "سطر بی‌جفت در LEFT",
   "WHERE b.id IS NULL"
  ],
  [
   "USING",
   "ستون هم‌نام",
   "USING (id)"
  ],
  [
   "نکته",
   "همیشه روی کلید ایندکس بذار",
   "CREATE INDEX"
  ]
 ],
 "roadmap": [
  [
   "HTML & CSS",
   "اسکلت و ظاهر صفحه",
   "۳ هفته"
  ],
  [
   "JavaScript",
   "منطق و تعامل",
   "۶ هفته"
  ],
  [
   "Git & GitHub",
   "نسخه‌بندی کد",
   "۱ هفته"
  ],
  [
   "Responsive + Tailwind",
   "موبایل‌فرست",
   "۲ هفته"
  ],
  [
   "React",
   "کامپوننت و state",
   "۶ هفته"
  ],
  [
   "TypeScript",
   "تایپ = باگ کمتر",
   "۲ هفته"
  ],
  [
   "APIs & fetch",
   "دیتا از سرور",
   "۲ هفته"
  ],
  [
   "Next.js",
   "SSR، روتینگ و SEO",
   "۴ هفته"
  ],
  [
   "Testing",
   "Vitest + Playwright",
   "۲ هفته"
  ],
  [
   "Deploy + Portfolio",
   "۳ پروژه‌ی واقعی",
   "۲ هفته"
  ]
 ],
 "oop": [
  [
   "کلاس و شیء",
   "یه نقشه، کلی ماشین",
   "new Car()"
  ],
  [
   "Constructor",
   "هر ماشین موقع ساخت رنگ می‌گیره",
   "new Car(\"blue\")"
  ],
  [
   "کپسوله‌سازی",
   "سرعت رو با پدال عوض می‌کنی، نه مستقیم",
   "private speed"
  ],
  [
   "انتزاع",
   "استارت می‌زنی؛ لازم نیست موتور بلد باشی",
   "start()"
  ],
  [
   "وراثت",
   "ماشین پلیس = همه‌ی ماشین + آژیر",
   "extends Car"
  ],
  [
   "چندریختی",
   "یه دستور، رفتارهای مختلف",
   "horn()"
  ],
  [
   "Overriding",
   "بچه رفتار پدر رو بازنویسی می‌کنه",
   "police.horn()"
  ],
  [
   "Overloading",
   "یه اسم، ورودی‌های مختلف",
   "drive(90, \"eco\")"
  ],
  [
   "Interface",
   "یه قول: هر کی Drivable باشه می‌رونه",
   "Drivable"
  ],
  [
   "Composition",
   "ماشین از قطعه‌ها ساخته شده",
   "engine + wheels"
  ]
 ],
 "loop": [
  [
   "مثلث",
   "Right Triangle",
   "if j <= i:"
  ],
  [
   "مربع توخالی",
   "Hollow Square",
   "if i in (0,6) or j in (0,6):"
  ],
  [
   "لوزی",
   "Diamond",
   "if abs(i-3) + abs(j-3) <= 3:"
  ],
  [
   "ضربدر",
   "X Pattern",
   "if i == j or i + j == 6:"
  ]
 ],
 "git": [
  [
   "commit",
   "یه عکس از کد فعلی؛ main یه قدم جلو میره",
   "git commit -m \"msg\""
  ],
  [
   "branch",
   "یه شاخه‌ی جدید؛ هیچ کامیتی ساخته نمیشه",
   "git branch feature"
  ],
  [
   "checkout",
   "HEAD رو می‌بره روی یه شاخه‌ی دیگه",
   "git checkout feature"
  ],
  [
   "merge",
   "دو شاخه رو با یه کامیت merge یکی می‌کنه",
   "git merge feature"
  ],
  [
   "rebase",
   "کامیت‌هات رو میذاره بالای main",
   "git rebase main"
  ],
  [
   "cherry-pick",
   "فقط یه کامیت خاص رو کپی می‌کنه",
   "git cherry-pick a1b2c3"
  ],
  [
   "revert",
   "با یه کامیت جدید خنثی می‌کنه؛ تاریخچه می‌مونه",
   "git revert HEAD"
  ],
  [
   "reset",
   "شاخه رو عقب می‌بره؛ بعدی‌ها از شاخه می‌افتن",
   "git reset HEAD~2"
  ],
  [
   "push",
   "کامیت‌هات رو می‌فرسته روی GitHub",
   "git push"
  ],
  [
   "pull",
   "کامیت‌های جدید رو از GitHub می‌گیره",
   "git pull"
  ]
 ],
 "ds": [
  [
   "Array",
   "خونه‌های شماره‌دار؛ مستقیم برو خونه‌ی ۳",
   "arr[3]"
  ],
  [
   "Stack",
   "بشقاب آخر، اول برمی‌داری",
   "LIFO"
  ],
  [
   "Queue",
   "صف سفارش: اولی، اول",
   "FIFO"
  ],
  [
   "Hash Map",
   "ادویه رو با برچسبش فوری پیدا می‌کنی",
   "map[\"salt\"]"
  ],
  [
   "Set",
   "جعبه‌ی ادویه؛ تکراری نداره",
   "{1, 2, 3}"
  ],
  [
   "Linked List",
   "هر تیکه آدرس تیکه‌ی بعدی رو داره",
   "node.next"
  ],
  [
   "Tree",
   "منو: دسته، زیردسته، غذا",
   "node.children"
  ],
  [
   "Graph",
   "مسیرهای پیک بین خونه‌ها",
   "nodes + edges"
  ]
 ],
 "py": [
  [
   "len",
   "طول رشته",
   "len(\"hi\") → 2"
  ],
  [
   "upper",
   "حروف بزرگ",
   "\"hi\".upper() → \"HI\""
  ],
  [
   "strip",
   "حذف فاصله‌ی اضافه",
   "\" hi \".strip()"
  ],
  [
   "split",
   "تیکه کردن",
   "\"a,b\".split(\",\")"
  ],
  [
   "join",
   "چسبوندن",
   "\"-\".join([\"a\",\"b\"])"
  ],
  [
   "replace",
   "جایگزینی",
   "\"cat\".replace(\"c\",\"b\")"
  ],
  [
   "find",
   "پیدا کردن جایگاه",
   "\"hello\".find(\"l\") → 2"
  ],
  [
   "endswith",
   "چک کردن آخرش",
   "\"a.py\".endswith(\".py\")"
  ],
  [
   "f-string",
   "قالب‌بندی",
   "f\"{name} is {age}\""
  ],
  [
   "[::-1]",
   "برعکس کردن",
   "\"abc\"[::-1] → \"cba\""
  ]
 ],
 "vscode": [
  [
   "Prettier",
   "فرمت خودکار با هر ذخیره",
   "format on save"
  ],
  [
   "ESLint",
   "باگ رو قبل از اجرا نشون میده",
   "eslint ."
  ],
  [
   "GitLens",
   "کی این خط رو نوشته؟",
   "git blame"
  ],
  [
   "Error Lens",
   "خطا کنار همون خط",
   "inline errors"
  ],
  [
   "Live Server",
   "رفرش خودکار مرورگر",
   "localhost:5500"
  ],
  [
   "Auto Rename",
   "تگ بسته هم عوض میشه",
   "<div> ↔ </div>"
  ],
  [
   "Path Intel.",
   "تکمیل آدرس فایل",
   "./components/"
  ],
  [
   "Ctrl+P",
   "باز کردن سریع فایل",
   "Quick Open"
  ],
  [
   "Ctrl+D",
   "انتخاب مورد بعدی",
   "multi-cursor"
  ],
  [
   "Ctrl+Shift+X",
   "پنل اکستنشن‌ها",
   "Install"
  ]
 ],
 "job": [
  [
   "let/const/var",
   "محدوده‌ی تابعی یا بلاکی",
   "const x = 1"
  ],
  [
   "== vs ===",
   "سه مساوی نوع رو هم چک می‌کنه",
   "\"1\" === 1 → false"
  ],
  [
   "Box Model",
   "۴ لایه‌ی دور هر المنت",
   "box-sizing: border-box"
  ],
  [
   "Flex / Grid",
   "یه بعدی / دو بعدی",
   "display: grid"
  ],
  [
   "Closure",
   "تابع، بیرونش رو یادشه",
   "() => count++"
  ],
  [
   "null / undef.",
   "عمداً خالی / هنوز مقدار نگرفته",
   "let a = null"
  ],
  [
   "Bubbling",
   "رویداد میره سمت والدها",
   "stopPropagation()"
  ],
  [
   "Promise",
   "مقدار در آینده",
   "await fetch()"
  ],
  [
   "Semantic",
   "تگ بامعنی برای سئو",
   "<main> <nav>"
  ],
  [
   "Storage",
   "کوکی با هر درخواست میره",
   "localStorage"
  ]
 ],
 "regex": [
  [
   "^",
   "شروع رشته",
   "^09"
  ],
  [
   "$",
   "پایان رشته",
   "\\.com$"
  ],
  [
   "\\d",
   "یه رقم",
   "\\d{4}"
  ],
  [
   "\\w",
   "حرف، رقم یا _",
   "\\w+"
  ],
  [
   ".",
   "هر کاراکتری",
   "a.c"
  ],
  [
   "+",
   "یک یا بیشتر",
   "\\d+"
  ],
  [
   "*",
   "صفر یا بیشتر",
   "a*"
  ],
  [
   "{n}",
   "دقیقاً n بار",
   "\\d{9}"
  ],
  [
   "[ ]",
   "یکی از این‌ها",
   "[aeiou]"
  ],
  [
   "موبایل",
   "شماره‌ی ایران",
   "^(\\+98|0)9\\d{9}$"
  ]
 ],
 "docker": [
  [
   "Dockerfile",
   "دستور پخت",
   "FROM python:3.12"
  ],
  [
   "Image",
   "غذای آماده‌ی فریز",
   "docker images"
  ],
  [
   "Container",
   "ظرفی که الان داغه",
   "docker ps"
  ],
  [
   "build",
   "پختن image",
   "docker build -t app ."
  ],
  [
   "run",
   "سرو کردن",
   "docker run -p 80:80 app"
  ],
  [
   "stop",
   "خاموش کردن",
   "docker stop app"
  ],
  [
   "logs",
   "دیدن خروجی",
   "docker logs -f app"
  ],
  [
   "exec",
   "رفتن داخلش",
   "docker exec -it app sh"
  ],
  [
   "volume",
   "داده‌ای که نمی‌پره",
   "-v data:/data"
  ],
  [
   "compose",
   "چند ظرف با هم",
   "docker compose up"
  ]
 ],
 "flex": [
  [
   "flex",
   "روشن کردن flex",
   "display: flex"
  ],
  [
   "direction",
   "سطر یا ستون",
   "flex-direction: column"
  ],
  [
   "center",
   "وسط افقی",
   "justify-content: center"
  ],
  [
   "between",
   "فاصله بین آیتم‌ها",
   "space-between"
  ],
  [
   "around",
   "فاصله دور آیتم‌ها",
   "space-around"
  ],
  [
   "align",
   "وسط عمودی",
   "align-items: center"
  ],
  [
   "gap",
   "فاصله‌ی ثابت",
   "gap: 16px"
  ],
  [
   "wrap",
   "رفتن به خط بعد",
   "flex-wrap: wrap"
  ],
  [
   "grow",
   "پر کردن جای خالی",
   "flex: 1"
  ],
  [
   "self",
   "استثنا برای یه آیتم",
   "align-self: end"
  ]
 ]
};

export const cheatSheets: CheatSheet[] = cheatSheetList.map(c => ({ ...c, items: sheetItems[c.id] }));
