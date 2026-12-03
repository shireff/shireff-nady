import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'الخدمات',
  description:
    'شغل frontend senior بـ React وNext.js وTypeScript: مراجعة frontend بسعر ثابت، سبرينت بناء أسبوعين، تعاقد شهري، وواجهات عربية RTL.',
  alternates: { canonical: '/services/ar' },
};

const offers = [
  {
    n: '01',
    title: 'مراجعة frontend',
    lead: 'أسبوع واحد، سعر ثابت. قراءة senior لتطبيق React أو Next.js قبل ما تصرف على إعادة بناء.',
    points: [
      'تقرير مكتوب بأهم 10 مشاكل، كل واحدة بسببها وأثرها والإصلاح المقترح',
      'مكالمة ساعة نمشي فيها على التقرير مع فريقك',
      'خطة إصلاح مقسمة على أسابيع، تسلمها للي هينفذ',
    ],
    fit: 'تطبيقك بطيء أو متلخبط أو صعب يتطور، ومحدش عارف الوقت بيروح فين.',
    price: 'من $900',
  },
  {
    n: '02',
    title: 'سبرينت بناء',
    lead: 'أسبوعين، مخرج واحد محدد، متفق عليه قبل ما نبدأ.',
    points: [
      'لوحة تحكم، مكتبة components، ميزة Next.js كبيرة، أو إنقاذ مشروع متعطل',
      'Pull requests في الريبو بتاعك، تتشاف وهي بتنزل',
      'ملاحظة حالة مرتين في الأسبوع وتسليم مكتوب في الآخر',
    ],
    fit: 'عارف إنت عايز تبني إيه، ومحتاج senior يبنيه صح، دلوقتي.',
    price: 'من $3,600 للسبرينت',
  },
  {
    n: '03',
    title: 'تعاقد مستمر',
    lead: '3 أيام في الأسبوع، مهندس frontend senior مدمج في فريق المنتج.',
    points: [
      'قرارات معمارية: استراتيجية الـ rendering والـ state والـ tooling ومعايير الكود',
      'Code review بيخلي الكود مقروء مع ما الفريق يكبر',
      'ميزات بتطلع بإيقاع فريقك، مش في طابور',
    ],
    fit: 'عندك فريق منتج ومفيش senior frontend يشيل القرارات.',
    price: '$4,800 شهريا',
  },
  {
    n: '04',
    title: 'واجهات عربية وRTL',
    lead: 'لمنتجات بتخدم مستخدم عربي ومحتاجة النسخة العربية مظبوطة، مش مترجمة وملزوقة.',
    points: [
      'اتجاه من اليمين لليسار، أيقونات معكوسة، أرقام وتواريخ، وتايبوغرافي عربي',
      'فورمز ورسائل خطأ بتتقري صح في اللغتين',
      'اختبار بالعربي والإنجليزي قبل التسليم',
    ],
    fit: 'بتنزل مصر أو الخليج أو أي سوق عربي، والنسخة العربية الحالية حاسس إنها زيادة.',
    price: '+15% فوق أي عرض',
  },
];

const steps = [
  {
    n: '1',
    title: 'قولّي إيه اللي بايظ',
    body: 'من فورم التواصل: المنتج إيه، وإيه المشكلة أو إيه اللي محتاج تبنيه، والميزانية التقريبية. سطرين كفاية للبداية.',
  },
  {
    n: '2',
    title: 'مكالمة 20 دقيقة',
    body: 'بنبص على المشكلة مع بعض. أقولك بصراحة لو دي مراجعة، ولا سبرينت، ولا حاجة متدفعليش عليها أصلا.',
  },
  {
    n: '3',
    title: 'عرض في صفحة واحدة',
    body: 'الـ scope والسعر والمواعيد مكتوبين. الشغل يبدأ بعد موافقتك بس، والسعر مبيتغيرش بعد ما يبدأ.',
  },
];

export default function ServicesArPage() {
  return (
    <div dir="rtl" lang="ar" className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-20 space-y-16 md:space-y-24">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">
          الخدمات
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black italic tracking-tighter bg-gradient-to-b from-white to-zinc-800 bg-clip-text text-transparent">
          شغل فرونت إند،
          <br />
          متعمل صح.
        </h1>
        <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
          أنا شريف، مهندس frontend senior بخبرة أكتر من 5 سنين، بشتغل بـ React وNext.js وTypeScript. أربع أنواع شغل، وكل واحد ليه scope
          مكتوب قبل ما يبدأ.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/contact"
            className="px-8 py-4 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
          >
            اطلب مراجعة مجانية
          </Link>
          <Link
            href="/services"
            className="px-8 py-4 rounded-xl glass-card text-zinc-300 text-xs font-black uppercase tracking-[0.2em] hover:text-white transition-colors"
          >
            English version
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {offers.map((offer) => (
          <div key={offer.n} className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-blue-400 text-xs font-black tracking-[0.3em]">{offer.n}</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">{offer.price}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">{offer.title}</h2>
            <p className="text-zinc-500 font-medium leading-relaxed">{offer.lead}</p>
            <ul className="space-y-3">
              {offer.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm text-zinc-400 leading-relaxed">
                  <span className="text-blue-400 font-black">+</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-zinc-500 border-t border-glass-border pt-4">
              <span className="text-zinc-300 font-bold">مناسب لو: </span>
              {offer.fit}
            </p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6 md:p-10 rounded-2xl border border-blue-500/30 space-y-4">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">مش متأكد محتاج أنهي عرض؟</h2>
        <p className="text-zinc-500 font-medium leading-relaxed">
          ابدأ بمراجعة مجانية. أبص على الريبو أو الموقع بتاعك 20 دقيقة وأقولك أهم 3 حاجات أنا هصلحها الأول، وليه.
          من غير فلوس ومن غير التزام، واحدة لكل شركة.
        </p>
        <Link
          href="/contact"
          className="inline-block px-6 py-3 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
        >
          اطلب المراجعة المجانية
        </Link>
      </div>

      <div className="space-y-8">
        <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter text-foreground">بيتمشي إزاي</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {steps.map((step) => (
            <div key={step.n} className="space-y-3">
              <div className="text-blue-400 text-xs font-black tracking-[0.3em]">خطوة {step.n}</div>
              <h3 className="text-xl font-black text-foreground">{step.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-2xl border border-glass-border space-y-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">ليه أنا</h2>
        <p className="text-zinc-500 font-medium leading-relaxed">
          مهندس frontend senior بخبرة أكتر من 5 سنين. في Appy من نوفمبر 2022، ومسؤول عن قرارات الـ frontend للمنتج: استراتيجية الـ rendering
          والـ tooling ومعايير الكود. قبل كده مهندس frontend وmentor في Instant، درّست React لأكتر من 80 مطور وراجعت
          أكتر من 50 مشروع.
        </p>
        <p className="text-zinc-500 font-medium leading-relaxed">
          من الشغل الأخير: نقل تطبيق React من client-side rendering لـ Next.js من غير ما المنتج يتكسر، بناء منصة حجز
          ومتجر لصالون، وواجهة شركة حلول أمنية في السعودية. بكتب عن المعمارية اللي ورا الشغل ده بالعربي والإنجليزي.
        </p>
        <Link href="/projects" className="inline-block text-blue-400 text-xs font-black uppercase tracking-[0.2em] hover:text-blue-300 transition-colors">
          شوف المشاريع
        </Link>
      </div>

      <div className="text-center space-y-6">
        <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter text-foreground">ابدأ برسالة.</h2>
        <p className="text-zinc-500 max-w-xl mx-auto font-medium">
          قولّي المنتج إيه وإيه اللي بايظ. برد في خلال يوم شغل واحد.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact"
            className="px-8 py-4 rounded-xl bg-blue-500 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-400 transition-colors"
          >
            تواصل معايا
          </Link>
          <a
            href="mailto:shireffn369@gmail.com"
            className="px-8 py-4 rounded-xl glass-card text-zinc-300 text-xs font-black uppercase tracking-[0.2em] hover:text-white transition-colors"
            dir="ltr"
          >
            shireffn369@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
