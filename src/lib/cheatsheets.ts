/**
 * Free cheat sheets offered on Instagram ("comment KEYWORD and we DM it to you").
 * Each one has a stable anchor on /free/ (e.g. /free/#terminal), which is the link the DM sends.
 * Images live in public/free/<id>.jpg.
 */
export type CheatSheet = { id: string; keyword: string; title: string; summary: string; tags: string };

export const cheatSheets: CheatSheet[] = [
  { id: "terminal", keyword: "TERMINAL", title: "۱۰ دستور ترمینال که هر روز لازمت می‌شه", summary: "pwd، ls، cd، mkdir، grep و بقیه، با یک مثال کوتاه برای هرکدام.", tags: "Linux · Mac · Git Bash" },
  { id: "http", keyword: "HTTP", title: "۱۰ کد وضعیت HTTP", summary: "از 200 و 201 تا 401، 403، 404 و 500؛ هرکدام یعنی چه و کی برمی‌گردد.", tags: "API · وب" },
  { id: "code", keyword: "CODE", title: "جستجوی دودویی در ۸ خط", summary: "Binary Search قدم‌به‌قدم، و چرا برای یک میلیون عنصر فقط حدود ۲۰ قدم لازم است.", tags: "الگوریتم · O(log n)" },
  { id: "net", keyword: "NET", title: "اینترنت مثل فرودگاه", summary: "DNS، IP، TCP، HTTPS و CDN با یک تشبیه ساده؛ از تایپ آدرس تا باز شدن سایت.", tags: "شبکه · وب" },
  { id: "api", keyword: "API", title: "API مثل گارسون", summary: "Request، Endpoint، Method، Header و Response؛ همه در یک رستوران.", tags: "REST · JSON" },
  { id: "db", keyword: "DB", title: "SQL یا NoSQL؟", summary: "کی جدول و کی سند؛ رابطه، تراکنش، مقیاس و قانون طلایی انتخاب.", tags: "دیتابیس" },
  { id: "sql", keyword: "SQL", title: "چیت‌شیت JOIN", summary: "INNER، LEFT، RIGHT، FULL، CROSS و SELF JOIN با مثال کوئری.", tags: "SQL" },
  { id: "roadmap", keyword: "ROADMAP", title: "نقشهٔ راه فرانت‌اند", summary: "ده قدم از HTML تا اولین کار: CSS، JavaScript، Git، React، TypeScript و دیپلوی.", tags: "مسیر یادگیری" },
  { id: "oop", keyword: "OOP", title: "۱۰ مفهوم OOP با یک ماشین", summary: "کلاس، شیء، وراثت، کپسوله‌سازی، چندریختی و بقیه، با یک ماشین.", tags: "برنامه‌نویسی شیءگرا" },
  { id: "loop", keyword: "LOOP", title: "۴ الگوی ستاره با یک حلقه", summary: "مثلث، مربع توخالی، لوزی و ضربدر؛ فقط شرط داخل حلقه عوض می‌شود.", tags: "Python · حلقه" },
  { id: "git", keyword: "GIT", title: "۱۰ دستور Git روی گراف کامیت", summary: "commit، branch، merge، rebase، cherry-pick، revert، reset و بقیه، روی گراف.", tags: "Git · GitHub" },
  { id: "ds", keyword: "DS", title: "۸ ساختار داده با یک رستوران", summary: "Array، Stack، Queue، Hash Map، Set، Linked List، Tree و Graph در آشپزخانه.", tags: "ساختار داده" },
  { id: "py", keyword: "PY", title: "رشته‌ها در پایتون", summary: "len، upper، strip، split، join، replace، find، f-string و برعکس کردن رشته، هرکدام با یک مثال.", tags: "Python" },
  { id: "vscode", keyword: "VSCODE", title: "VS Code سریع‌تر", summary: "۷ اکستنشن که وقت می‌خرد (Prettier، ESLint، GitLens و…) و ۳ میان‌بر کاربردی.", tags: "ابزار · ادیتور" },
  { id: "job", keyword: "JOB", title: "۱۰ سؤال مصاحبهٔ جونیور فرانت", summary: "let و const، == و ===، Box Model، Closure، Promise و بقیه، با جواب کوتاه.", tags: "مصاحبه · JavaScript" },
  { id: "regex", keyword: "REGEX", title: "چیت‌شیت Regex", summary: "ده علامت پرکاربرد، به‌همراه الگوی چک کردن شمارهٔ موبایل ایران.", tags: "Regex · اعتبارسنجی" },
  { id: "docker", keyword: "DOCKER", title: "Docker مثل ظرف غذا", summary: "Dockerfile، Image و Container، و ده دستوری که هر روز لازم می‌شود.", tags: "Docker · DevOps" },
  { id: "flex", keyword: "FLEX", title: "چیت‌شیت Flexbox", summary: "وسط‌چین کردن و چیدمان با justify-content، align-items، gap و flex: 1.", tags: "CSS" },
];
