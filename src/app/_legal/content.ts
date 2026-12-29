import type { Locale } from "@/i18n/config";

/** Privacy policy and terms, translated faithfully from the Persian originals. */
type Block = { h: string; p?: string; ul?: string[] };
export type LegalDoc = { metaTitle: string; title: string; description: string; intro: string; blocks: Block[] };
export type LegalKind = "privacy" | "terms";

export const legalUi: Record<Locale, { home: string; privacy: string; terms: string; updated: string; contactTitle: string; contactA: string; contactB: string }> = {
  fa: { home: "صفحه‌ی اصلی", privacy: "حریم خصوصی", terms: "شرایط استفاده", updated: "آخرین به‌روزرسانی: ۸ دی ۱۴۰۵", contactTitle: "تماس", contactA: "برای هر پرسش درباره‌ی این صفحه به", contactB: "ایمیل بزنید." },
  en: { home: "Home", privacy: "Privacy", terms: "Terms of use", updated: "Last updated: 29 December 2026", contactTitle: "Contact", contactA: "For any question about this page, email", contactB: "" },
  fr: { home: "Accueil", privacy: "Confidentialité", terms: "Conditions d’utilisation", updated: "Dernière mise à jour : 29 décembre 2026", contactTitle: "Contact", contactA: "Pour toute question sur cette page, écrivez à", contactB: "" },
  ar: { home: "الصفحة الرئيسية", privacy: "الخصوصية", terms: "شروط الاستخدام", updated: "آخر تحديث: ٢٩ ديسمبر ٢٠٢٦", contactTitle: "التواصل", contactA: "لأي سؤال حول هذه الصفحة، راسلني على", contactB: "" },
};

export const legal: Record<LegalKind, Record<Locale, LegalDoc>> = {
  privacy: {
    fa: {
      metaTitle: "حریم خصوصی", title: "سیاست حریم خصوصی",
      description: "چه اطلاعاتی در سایت آیسا حاجی‌پور ذخیره می‌شود، برای چه کاری استفاده می‌شود، کجا نگه داشته می‌شود و چطور می‌توانی حذفش کنی.",
      intro: "این سایت متعلق به آیسا حاجی‌پور، طراح و توسعه‌دهنده‌ی مستقل وب، است. این صفحه توضیح می‌دهد هنگام بازدید، ساختن حساب یا ثبت سفارش چه اطلاعاتی نگه داشته می‌شود.",
      blocks: [
        { h: "چه اطلاعاتی جمع می‌شود", ul: ["نام، ایمیل و شماره‌ی موبایل، هنگام ثبت‌نام. باز کردن سایت‌های نمونه شماره‌ی موبایل می‌خواهد؛ کسی که با گوگل وارد شده، یک بار آن را می‌نویسد. این‌که اجازه‌ی پیامک داده‌اید یا نه و زمانش هم ثبت می‌شود.", "اگر با گوگل وارد شوید: فقط نام، ایمیل و تصویر پروفایل حساب گوگل شما. به هیچ داده‌ی دیگری از حساب گوگل شما دسترسی ندارم.", "جزئیات سفارش‌ها و پیام‌هایی که در پنل می‌نویسید.", "اگر فرم سفارش سایت را بدون حساب بفرستید: نام، راه تماس و توضیحی که در فرم می‌نویسید. برای جلوگیری از ارسال انبوه، یک اثر رمزشده از آی‌پی هم برای مدت کوتاه نگه داشته می‌شود؛ خود آی‌پی ذخیره نمی‌شود.", "وقتی با شماره‌ی موبایل وارد می‌شوید: برای جلوگیری از حدس زدن رمز، شماره‌ای که می‌نویسید و یک اثر رمزشده از آی‌پی حدود یک روز نگه داشته می‌شود؛ خود آی‌پی ذخیره نمی‌شود.", "آمار بی‌نام بازدید: صفحه‌هایی که باز می‌کنید، مدت ماندن روی هر صفحه، نوع دستگاه، زبان و نام سایتی که از آن آمده‌اید، همراه یک شناسه‌ی تصادفی که در مرورگر خودتان نگه داشته می‌شود. نشانی IP، کوکی و نام شما ذخیره نمی‌شود و این آمار فقط برای دیدن تعداد بازدیدها استفاده می‌شود."] },
        { h: "برای چه استفاده می‌شود", p: "فقط برای ورود شما به پنل، انجام سفارش و پاسخ دادن به پیام‌ها. اگر تیک پیامک را زده باشید، شماره‌تان برای پیگیری و پیشنهادهای همین سایت هم استفاده می‌شود و هر وقت بگویید یا تیک را در حسابتان بردارید، قطع می‌شود. اطلاعات شما فروخته نمی‌شود و به هیچ تبلیغ‌کننده‌ی دیگری داده نمی‌شود." },
        { h: "کجا نگه داشته می‌شود", p: "داده‌ها در سرویس Supabase (سرور اروپا) با دسترسی محدود نگه داشته می‌شوند. هر کاربر فقط سفارش‌ها و پیام‌های خودش را می‌بیند." },
        { h: "حذف اطلاعات", p: "هر زمان بخواهید، با یک ایمیل حساب و همه‌ی اطلاعاتتان حذف می‌شود." },
      ],
    },
    en: {
      metaTitle: "Privacy policy and your data", title: "Privacy policy",
      description: "What information the Aisa Hajipour website stores, what it is used for, where it is kept and how to have it deleted.",
      intro: "This website belongs to Aisa Hajipour, an independent web designer and developer. This page explains what information is kept when you create an account or place an order.",
      blocks: [
        { h: "What is collected", ul: ["Your name, email and mobile number when you sign up. Opening the sample sites needs a mobile number; people who sign in with Google enter it once. Whether you agreed to text messages, and when, is also recorded.", "If you sign in with Google: only your Google account’s name, email and profile picture. I have no access to any other data in your Google account.", "The details of your orders and the messages you write in the panel.", "If you send the order form without an account: the name, contact details and description you enter in it. To stop mass sending, a one-way hash of your IP address is also kept for a short time; the address itself is not stored.", "When you sign in with a phone number: to stop password guessing, the number you typed and a one-way hash of your IP address are kept for about a day; the address itself is not stored.", "Anonymous visit statistics: the pages you open, how long each stays on screen, device type, language and the name of the site you came from, with a random id kept in your own browser. No IP address, cookie or name is stored, and these statistics are used only to count visits."] },
        { h: "What it is used for", p: "Only to sign you in to the panel, carry out your order and reply to your messages. If you ticked the box for text messages, your number is also used for follow-ups and offers from this site; tell me at any time, or untick it in your account, and they stop. Your information is never sold and never given to other advertisers." },
        { h: "Where it is stored", p: "Data is kept on Supabase (servers in Europe) with restricted access. Each user sees only their own orders and messages." },
        { h: "Deleting your data", p: "Whenever you like, one email is enough to delete your account and all of your information." },
      ],
    },
    fr: {
      metaTitle: "Confidentialité", title: "Politique de confidentialité",
      description: "Les informations conservées par le site d’Aisa Hajipour et la façon dont elles sont utilisées.",
      intro: "Ce site appartient à Aisa Hajipour, conceptrice et développeuse web indépendante. Cette page explique quelles informations sont conservées lorsque vous créez un compte ou passez une commande.",
      blocks: [
        { h: "Informations collectées", ul: ["Votre nom, votre e-mail et votre numéro de mobile lors de l’inscription. L’ouverture des sites d’exemple demande un numéro de mobile ; si vous vous connectez avec Google, vous l’indiquez une fois. Votre accord pour les SMS et sa date sont aussi enregistrés.", "Si vous vous connectez avec Google : uniquement le nom, l’e-mail et la photo de profil de votre compte Google. Je n’ai accès à aucune autre donnée de votre compte Google.", "Le détail de vos commandes et les messages que vous écrivez dans l’espace client.", "Si vous envoyez le formulaire de demande sans compte : le nom, le moyen de contact et la description que vous y saisissez. Pour éviter les envois en masse, une empreinte irréversible de votre adresse IP est aussi conservée peu de temps ; l’adresse elle-même n’est pas enregistrée.", "Lors d’une connexion par numéro de téléphone : pour empêcher de deviner les mots de passe, le numéro saisi et une empreinte irréversible de votre adresse IP sont conservés environ un jour ; l’adresse elle-même n’est pas enregistrée.", "Des statistiques de visite anonymes : les pages ouvertes, le temps passé sur chacune, le type d’appareil, la langue et le nom du site d’où vous venez, avec un identifiant aléatoire conservé dans votre propre navigateur. Aucune adresse IP, aucun cookie ni nom n’est enregistré ; ces statistiques servent uniquement à compter les visites."] },
        { h: "À quoi elles servent", p: "Uniquement à vous connecter à l’espace client, à réaliser votre commande et à répondre à vos messages. Si vous avez coché la case des SMS, votre numéro sert aussi au suivi et aux offres de ce site ; dites-le-moi ou décochez la case dans votre compte, et ils s’arrêtent. Vos informations ne sont jamais vendues ni transmises à d’autres annonceurs." },
        { h: "Où elles sont conservées", p: "Les données sont conservées sur Supabase (serveurs en Europe) avec un accès restreint. Chaque utilisateur ne voit que ses propres commandes et messages." },
        { h: "Suppression des données", p: "À tout moment, un simple e-mail suffit pour supprimer votre compte et l’ensemble de vos informations." },
      ],
    },
    ar: {
      metaTitle: "الخصوصية", title: "سياسة الخصوصية",
      description: "ما المعلومات التي يحفظها موقع آيسا حاجي بور، ولماذا تُستخدم، وأين تُحفظ، وكيف يمكنك طلب حذفها.",
      intro: "هذا الموقع ملك لآيسا حاجي بور، مصمّمة ومطوّرة ويب مستقلة. توضّح هذه الصفحة ما المعلومات التي تُحفظ عند إنشاء حساب أو تقديم طلب.",
      blocks: [
        { h: "ما المعلومات التي تُجمع", ul: ["الاسم والبريد الإلكتروني ورقم الجوال عند التسجيل. يتطلب فتح المواقع النموذجية رقم جوال، ومن يسجّل الدخول بحساب Google يكتبه مرة واحدة. وتُحفظ أيضًا موافقتك على الرسائل النصية ووقتها.", "إذا سجّلت الدخول بحساب Google: الاسم والبريد الإلكتروني وصورة الملف الشخصي لحسابك فقط. لا أصل إلى أي بيانات أخرى في حسابك على Google.", "تفاصيل الطلبات والرسائل التي تكتبها في اللوحة.", "إذا أرسلت نموذج الطلب دون حساب: الاسم ووسيلة التواصل والوصف الذي تكتبه فيه. ولمنع الإرسال الجماعي تُحفظ لمدة قصيرة بصمة غير قابلة للعكس لعنوان IP؛ أما العنوان نفسه فلا يُخزَّن.", "عند تسجيل الدخول برقم الهاتف: لمنع تخمين كلمات المرور، يُحفظ الرقم الذي تكتبه وبصمة غير قابلة للعكس لعنوان IP نحو يوم واحد؛ أما العنوان نفسه فلا يُخزَّن.", "إحصاءات زيارة مجهولة الهوية: الصفحات التي تفتحها، ومدة بقاء كل صفحة على الشاشة، ونوع الجهاز، واللغة، واسم الموقع الذي أتيت منه، مع معرّف عشوائي يُحفظ في متصفحك أنت. لا يُخزَّن عنوان IP ولا ملفات تعريف الارتباط ولا اسمك، وتُستخدم هذه الإحصاءات لعدّ الزيارات فقط."] },
        { h: "فيمَ تُستخدم", p: "فقط لتسجيل دخولك إلى اللوحة، وتنفيذ طلبك، والرد على رسائلك. إذا وضعت علامة الموافقة على الرسائل النصية فيُستخدم رقمك أيضًا للمتابعة وعروض هذا الموقع، وتتوقف متى طلبت ذلك أو أزلت العلامة من حسابك. لا تُباع معلوماتك ولا تُعطى لمعلنين آخرين." },
        { h: "أين تُحفظ", p: "تُحفظ البيانات في خدمة Supabase (خوادم في أوروبا) بصلاحيات وصول محدودة. لا يرى كل مستخدم إلا طلباته ورسائله." },
        { h: "حذف المعلومات", p: "متى شئت، تكفي رسالة بريد إلكتروني واحدة لحذف حسابك وجميع معلوماتك." },
      ],
    },
  },
  terms: {
    fa: {
      metaTitle: "شرایط استفاده", title: "شرایط استفاده",
      description: "شرایط استفاده از سایت و پنل سفارش آیسا حاجی‌پور: ثبت سفارش، حساب کاربری، محتوا و مالکیت، و تغییر شرایط به زبان ساده.",
      intro: "با ساخت حساب یا ثبت سفارش در این سایت، این شرایط را می‌پذیرید.",
      blocks: [
        { h: "ثبت سفارش", p: "ثبت سفارش در پنل یک درخواست است و تعهدی ایجاد نمی‌کند. قیمت و زمان تحویل بعد از بررسی اعلام می‌شود و کار فقط پس از تأیید شما شروع می‌شود." },
        { h: "حساب کاربری", p: "شما مسئول درستی اطلاعات حساب و حفظ رمز آن هستید. حساب‌هایی که برای سوءاستفاده یا ارسال هرزنامه استفاده شوند غیرفعال می‌شوند." },
        { h: "محتوا و مالکیت", p: "محتوایی که برای پروژه می‌فرستید متعلق به خود شماست. پس از تسویه، حق استفاده از کار تحویل‌شده با شماست، مگر آنکه در توافق پروژه چیز دیگری آمده باشد." },
        { h: "تغییرات", p: "این شرایط ممکن است به‌روز شود. تاریخ آخرین تغییر بالای همین صفحه نوشته می‌شود." },
      ],
    },
    en: {
      metaTitle: "Terms of use", title: "Terms of use",
      description: "Terms of use for Aisa Hajipour’s website and order panel: placing an order, your account, content and ownership, and changes, in plain words.",
      intro: "By creating an account or placing an order on this website, you accept these terms.",
      blocks: [
        { h: "Placing an order", p: "An order placed in the panel is a request and creates no obligation. The price and delivery time are given after review, and work starts only once you approve them." },
        { h: "Your account", p: "You are responsible for keeping your account details accurate and your password safe. Accounts used for abuse or spam are deactivated." },
        { h: "Content and ownership", p: "The content you send for a project remains yours. Once the project is paid for, you hold the right to use the delivered work, unless the project agreement says otherwise." },
        { h: "Changes", p: "These terms may be updated. The date of the latest change is shown at the top of this page." },
      ],
    },
    fr: {
      metaTitle: "Conditions d’utilisation", title: "Conditions d’utilisation",
      description: "Conditions d’utilisation du site et de l’espace de commande d’Aisa Hajipour.",
      intro: "En créant un compte ou en passant une commande sur ce site, vous acceptez ces conditions.",
      blocks: [
        { h: "Passer une commande", p: "Une commande passée dans l’espace client est une demande et n’engage à rien. Le prix et le délai de livraison sont communiqués après étude, et le travail ne commence qu’après votre accord." },
        { h: "Votre compte", p: "Vous êtes responsable de l’exactitude des informations de votre compte et de la confidentialité de votre mot de passe. Les comptes utilisés de manière abusive ou pour envoyer du spam sont désactivés." },
        { h: "Contenus et propriété", p: "Les contenus que vous envoyez pour un projet restent les vôtres. Une fois le projet réglé, le droit d’utiliser le travail livré vous revient, sauf mention contraire dans l’accord de projet." },
        { h: "Modifications", p: "Ces conditions peuvent être mises à jour. La date de la dernière modification figure en haut de cette page." },
      ],
    },
    ar: {
      metaTitle: "شروط الاستخدام", title: "شروط الاستخدام",
      description: "شروط استخدام موقع آيسا حاجي بور ولوحة الطلبات: تقديم الطلب والحساب والمحتوى والملكية وتغيير الشروط بلغة بسيطة.",
      intro: "بإنشاء حساب أو تقديم طلب في هذا الموقع، فإنك توافق على هذه الشروط.",
      blocks: [
        { h: "تقديم الطلب", p: "تقديم الطلب في اللوحة هو مجرد طلب ولا يُنشئ أي التزام. يُعلَن السعر وموعد التسليم بعد المراجعة، ولا يبدأ العمل إلا بعد موافقتك." },
        { h: "الحساب", p: "أنت مسؤول عن صحة معلومات حسابك والحفاظ على كلمة مروره. تُعطَّل الحسابات التي تُستخدم لإساءة الاستخدام أو لإرسال الرسائل المزعجة." },
        { h: "المحتوى والملكية", p: "المحتوى الذي ترسله للمشروع ملك لك. بعد السداد، يعود إليك حق استخدام العمل المسلَّم، ما لم ينص اتفاق المشروع على خلاف ذلك." },
        { h: "التغييرات", p: "قد تُحدَّث هذه الشروط. يُذكر تاريخ آخر تغيير أعلى هذه الصفحة." },
      ],
    },
  },
};
