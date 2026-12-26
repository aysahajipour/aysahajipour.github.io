// Answers to the quiz and game posts on Instagram (@limestack.dev).
// Each id is a stable anchor (/challenges/#id) for story link stickers and DMs.
export type Challenge = {
  id: string;
  lang: string;
  title: string;
  code: string;
  options: string[];
  answer: number;
  explain: string;
  fix?: string;
};

export const challenges: Challenge[] = [
  {
    id: "py-list",
    lang: "Python",
    title: "خروجی این کد پایتون چیه؟",
    code: "a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)",
    options: ["[1, 2, 3]", "[1, 2, 3, 4]", "Error"],
    answer: 1,
    explain: "b = a لیست را کپی نمی‌کند. هر دو اسم به یک لیست اشاره می‌کنند، پس تغییر b در a هم دیده می‌شود.",
    fix: "b = a.copy()",
  },
  {
    id: "js-typeof-null",
    lang: "JavaScript",
    title: "typeof null چی برمی‌گردونه؟",
    code: "console.log(typeof null)",
    options: ['"null"', '"object"', '"undefined"'],
    answer: 1,
    explain: "یک باگ قدیمی از نسخه‌ی اول جاوااسکریپت در ۱۹۹۵ است که هیچ‌وقت درست نشد، چون درست کردنش نصف وب را خراب می‌کرد. برای چک کردن null مستقیم مقایسه کن.",
    fix: "x === null",
  },
  {
    id: "css-specificity",
    lang: "CSS",
    title: "این متن چه رنگی میشه؟",
    code: '<p id="t" class="c">Hi</p>\n\n#t { color: red; }\n.c { color: blue; }\np  { color: green; }',
    options: ["red", "blue", "green"],
    answer: 0,
    explain: "قانون Specificity: انتخاب‌گر id از class قوی‌تر است و class از اسم تگ. این‌جا ترتیب خط‌ها مهم نیست و #t برنده است.",
  },
  {
    id: "js-array-plus",
    lang: "JavaScript",
    title: "خروجی این کد چیه؟",
    code: "console.log([] + [])",
    options: ['""', "[]", "0"],
    answer: 0,
    explain: "عملگر + وقتی با آرایه کار کند، اول هر دو را به رشته تبدیل می‌کند. آرایه‌ی خالی هم می‌شود رشته‌ی خالی، پس \"\" + \"\" یعنی \"\".",
  },
  {
    id: "js-minus-plus",
    lang: "JavaScript",
    title: "خروجی چیه؟ (ریل «حدس بزن»)",
    code: 'console.log("5" - 2)\nconsole.log("5" + 2)',
    options: ["3 · 7", '3 · "52"', 'NaN · "52"'],
    answer: 1,
    explain: "عملگر - فقط روی عدد معنی دارد، پس رشته‌ی \"5\" را به عدد تبدیل می‌کند و جواب 3 می‌شود. ولی + وقتی یک طرفش رشته باشد، دو طرف را به هم می‌چسباند و \"52\" می‌سازد.",
    fix: 'Number("5") + 2',
  },
  {
    id: "py-string-mul",
    lang: "Python",
    title: "این کد چی چاپ می‌کنه؟",
    code: 'print("5" * 3)',
    options: ["15", "555", "Error"],
    answer: 1,
    explain: "ضرب رشته در عدد یعنی تکرار رشته. \"5\" سه بار پشت هم می‌آید و می‌شود \"555\". برای ضرب عددی اول تبدیلش کن.",
    fix: 'int("5") * 3',
  },
  {
    id: "py-find-bug",
    lang: "Python",
    title: "باگ تو کدوم خطه؟ جمع باید ۱۶ بشه ولی ۱۳ چاپ میشه",
    code: "nums = [3, 8, 5]        # line 1\ntotal = 0               # line 2\nfor i in range(1, len(nums)):  # line 3\n    total += nums[i]    # line 4\nprint(total)            # line 5",
    options: ["خط ۱", "خط ۳", "خط ۴"],
    answer: 1,
    explain: "اندیس لیست از 0 شروع می‌شود، نه 1. range(1, ...) عدد اول یعنی 3 را جا می‌اندازد و جمع 13 می‌شود.",
    fix: "total = sum(nums)",
  },
  {
    id: "sql-delete",
    lang: "SQL",
    title: "این کوئری چرا کل دیتابیس رو به باد میده؟",
    code: "-- delete user #7\nDELETE FROM users;",
    options: ["اسم جدول اشتباهه", "WHERE جا افتاده", "باید DROP می‌نوشت"],
    answer: 1,
    explain: "بدون WHERE، دستور DELETE همه‌ی ردیف‌های جدول را پاک می‌کند. قبل از هر DELETE اول همان WHERE را با SELECT امتحان کن.",
    fix: "DELETE FROM users WHERE id = 7;",
  },
  {
    id: "git-reset",
    lang: "Git",
    title: "آخرین کامیت رو برگردون، ولی تغییرات بمونه",
    code: "# کدوم دستور؟",
    options: ["git reset --soft HEAD~1", "git reset --hard HEAD~1", "git rm ."],
    answer: 0,
    explain: "--soft فقط کامیت را برمی‌دارد و تغییرات آماده‌ی کامیت می‌مانند. --hard همه‌چیز را پاک می‌کند و برگرداندنش سخت است.",
  },
  {
    id: "py-len-farsi",
    lang: "Python",
    title: 'len("سلام") چند میشه؟',
    code: 'print(len("سلام"))',
    options: ["4", "8", "1"],
    answer: 0,
    explain: "len تعداد کاراکترها را می‌شمارد، نه بایت‌ها. «سلام» چهار حرف است. هر حرف فارسی در UTF-8 دو بایت است، پس تعداد بایت‌ها 8 می‌شود.",
    fix: 'len("سلام".encode())  # 8',
  },
];
