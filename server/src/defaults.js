// المحتوى الافتراضي الذي يُضاف عند أول تشغيل فقط. كل شيء قابل للتعديل من لوحة التحكم.

const img = (id) => `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;

export const defaultSettings = {
  _id: 'main',
  company: {
    name: 'البراء للطاقة الشمسية',
    shortName: 'البراء',
    tagline: 'للطاقة الشمسية',
    about:
      'البراء للطاقة المتجددة، شريكك الموثوق لمستقبل مشرق. نقدم حلول الطاقة المستدامة لتضيء منزلك 24/7 بأحدث التقنيات.',
  },
  contact: {
    whatsapp: '963944123456',
    whatsappGreeting: 'مرحباً، أود الاستفسار عن منظومات الطاقة الشمسية',
    phone: '+963 944 123 456',
    email: 'info@albaraa-syria.com',
    address: 'اوتستراد المزة، جانب برج تالا',
    city: 'دمشق، سوريا',
    workingHours: 'السبت - الخميس: 9 صباحاً - 6 مساءً',
  },
  hero: {
    badge: 'مستقبل الطاقة بين يديك ⚡',
    title: 'استثمر في',
    highlight: 'الشمس',
    titleEnd: 'ووفر في فاتورتك',
    subtitle:
      'البراء للطاقة المتجددة تقدم لك أحدث حلول الطاقة الشمسية للمنازل والشركات. جودة عالمية، تركيب احترافي، وضمان طويل الأمد.',
    imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2072&auto=format&fit=crop',
    bullets: ['ضمان يصل لـ 25 سنة', 'صيانة دورية مجانية', 'دعم فني 24/7'],
  },
  stats: { projects: 500, years: 10, customers: 1200, warrantyYears: 25 },
  features: [
    {
      title: 'جودة عالمية مضمونة',
      description: 'نستخدم ألواح وبطاريات من ماركات عالمية موثوقة (Longi, Jinko, Growatt) لضمان عمر طويل.',
      icon: 'ShieldCheck',
    },
    {
      title: 'حلول لمشاكل التقنين',
      description: 'نصمم منظومات هجينة (Hybrid) تضمن لك الكهرباء 24 ساعة حتى في أوقات انقطاع الشبكة.',
      icon: 'Zap',
    },
    {
      title: 'كفالة وصيانة حقيقية',
      description: 'ورشاتنا الفنية جاهزة دائماً للصيانة والدعم الفني في جميع المحافظات السورية.',
      icon: 'Wrench',
    },
  ],
  whatsappTemplates: [
    {
      key: 'new',
      title: 'تأكيد استلام الطلب',
      body: 'مرحباً {name} 👋\nشكراً لتواصلك مع {company}.\nتم استلام طلبك رقم {number} وسيتواصل معك أحد مستشارينا قريباً.',
    },
    {
      key: 'contacted',
      title: 'متابعة وجمع معلومات',
      body: 'مرحباً {name}، معك فريق {company} بخصوص طلبك {number}.\nهل يمكنك إرسال صورة للسطح وفاتورة الاستهلاك أو قائمة الأجهزة التي تريد تشغيلها؟',
    },
    {
      key: 'site_visit',
      title: 'تحديد موعد كشف',
      body: 'مرحباً {name}، نود تحديد موعد للكشف الميداني على موقعك بخصوص الطلب {number}.\nالموعد المقترح: {date}\nهل يناسبك؟',
    },
    {
      key: 'quoted',
      title: 'إرسال عرض السعر',
      body: 'مرحباً {name}، عرض السعر الخاص بطلبك {number} أصبح جاهزاً.\nالقيمة الإجمالية: {quote}$\nيسعدنا الإجابة عن أي استفسار.',
    },
    {
      key: 'installing',
      title: 'بدء التركيب',
      body: 'مرحباً {name}، نود إعلامك أن فريق التركيب سيبدأ العمل على منظومتك (طلب {number}) بتاريخ {date}.',
    },
    {
      key: 'completed',
      title: 'شكر بعد التسليم',
      body: 'شكراً لثقتك بـ {company} يا {name} 🌞\nتم تسليم منظومتك بنجاح. لا تتردد بالتواصل معنا لأي صيانة أو استفسار، ويسعدنا تقييمك لتجربتك معنا.',
    },
  ],
  seo: {
    title: 'البراء للطاقة الشمسية | حلول الطاقة المتجددة في سوريا',
    description:
      'شركة البراء للطاقة الشمسية في سوريا. نقدم أفضل منظومات الطاقة للمنازل، المعامل، والآبار الزراعية. استشارات ذكية، كفالة حقيقية، وصيانة دورية.',
    keywords: 'طاقة شمسية سوريا, ألواح طاقة شمسية, إنفرترات, بطاريات ليثيوم, منظومات طاقة دمشق',
  },
};

export const defaultServices = [
  {
    title: 'منظومات منزلية متكاملة',
    description: 'حلول شاملة للإنارة وتشغيل البرادات والغسالات للاستغناء التام عن التقنين والأمبيرات.',
    icon: 'Home',
  },
  {
    title: 'حلول للمعامل والمشاريع',
    description: 'منظومات صناعية ضخمة لتأمين استمرارية العمل في المصانع والورش دون توقف.',
    icon: 'Factory',
  },
  {
    title: 'طاقة للآبار الزراعية',
    description: 'غطاسات ومضخات تعمل على الطاقة الشمسية مباشرة، الحل الأوفر للمزارع البعيدة.',
    icon: 'Sprout',
  },
  {
    title: 'صيانة وتحديث',
    description: 'صيانة دورية للألواح والإنفرترات، وتحديث المنظومات القديمة لرفع كفاءتها.',
    icon: 'Wrench',
  },
].map((s, i) => ({ ...s, order: i }));

export const defaultProjects = [
  { title: 'منظومة تجارية', location: 'حلب - المدينة الصناعية', governorate: 'حلب', category: 'commercial', capacity: 'نظام 50 كيلو واط', imageUrl: img('photo-1509391366360-2e959784a276') },
  { title: 'تشغيل مزرعة دواجن', location: 'درعا - أزرع', governorate: 'درعا', category: 'agricultural', capacity: 'ضخ مياه 30 حصان', imageUrl: img('photo-1508514177221-188b1cf16e9d') },
  { title: 'مشروع منزلي متكامل', location: 'ريف دمشق - يعفور', governorate: 'ريف دمشق', category: 'home', capacity: 'نظام هجين 8 كيلو واط', imageUrl: img('photo-1613665813446-82a78c468a1d') },
  { title: 'مشروع ري زراعي', location: 'حماة - الغاب', governorate: 'حماة', category: 'agricultural', capacity: 'غطاس 40 حصان', imageUrl: img('photo-1497440001374-f26997328c1b') },
  { title: 'فيلا سكنية', location: 'اللاذقية', governorate: 'اللاذقية', category: 'home', capacity: 'نظام 15 كيلو واط', imageUrl: img('photo-1559302504-64aae6ca6b6d') },
].map((p, i) => ({ ...p, order: i }));

export const defaultPackages = [
  {
    name: 'باقة الإنارة والأساسيات',
    capacityKw: 2.5,
    suitableFor: 'شقة صغيرة: إنارة، راوتر، تلفاز، براد صغير',
    panels: 4,
    inverterKw: 3,
    batteryKwh: 2.5,
    priceUsd: 1150,
    features: ['4 ألواح 620 واط', 'إنفرتر هجين 3 كيلو', 'بطارية ليثيوم 2.5 كيلو واط ساعي', 'تركيب وتمديدات'],
  },
  {
    name: 'باقة المنزل المتكامل',
    capacityKw: 5,
    suitableFor: 'منزل عائلي: براد، غسالة، إنارة، مضخة مياه، تلفاز',
    panels: 8,
    inverterKw: 6,
    batteryKwh: 5,
    priceUsd: 2350,
    popular: true,
    features: ['8 ألواح 620 واط', 'إنفرتر هجين 6 كيلو', 'بطارية ليثيوم 5 كيلو واط ساعي', 'حماية كاملة وتأريض', 'صيانة مجانية سنة'],
  },
  {
    name: 'باقة الفيلا والمكيفات',
    capacityKw: 10,
    suitableFor: 'فيلا أو منزل كبير مع مكيفات وسخان',
    panels: 16,
    inverterKw: 10,
    batteryKwh: 10,
    priceUsd: 4700,
    features: ['16 لوح 620 واط', 'إنفرتر هجين 10 كيلو', 'بطاريات ليثيوم 10 كيلو واط ساعي', 'مراقبة عبر الموبايل', 'صيانة مجانية سنتين'],
  },
].map((p, i) => ({ ...p, order: i }));

export const defaultProducts = [
  { name: 'لوح Longi Hi-MO 620 واط', brand: 'Longi', category: 'panel', priceUsd: 78, warrantyYears: 25, specs: ['أحادي البلورة', 'كفاءة 22.5%', 'ثنائي الوجه'], imageUrl: img('photo-1509391366360-2e959784a276') },
  { name: 'لوح Jinko Tiger Neo 590 واط', brand: 'Jinko', category: 'panel', priceUsd: 72, warrantyYears: 25, specs: ['تقنية N-Type', 'كفاءة 22.3%'], imageUrl: img('photo-1508514177221-188b1cf16e9d') },
  { name: 'إنفرتر Growatt هجين 6 كيلو', brand: 'Growatt', category: 'inverter', priceUsd: 650, warrantyYears: 5, specs: ['هجين On/Off Grid', 'WiFi للمراقبة', 'MPPT مزدوج'] },
  { name: 'إنفرتر Deye هجين 8 كيلو', brand: 'Deye', category: 'inverter', priceUsd: 1150, warrantyYears: 5, specs: ['هجين', 'يدعم البطاريات المتوازية'] },
  { name: 'بطارية ليثيوم 5.12 كيلو واط ساعي', brand: 'Pylontech', category: 'battery', priceUsd: 820, warrantyYears: 10, specs: ['LiFePO4', '6000 دورة شحن', 'BMS ذكي'] },
  { name: 'غطاس شمسي 10 حصان', brand: 'Pedrollo', category: 'pump', priceUsd: 1450, warrantyYears: 2, specs: ['يعمل مباشرة على الألواح', 'إنفرتر ضخ مخصص'] },
].map((p, i) => ({ ...p, order: i }));

export const defaultFaqs = [
  { question: 'كم لوح أحتاج لتشغيل منزلي؟', answer: 'يعتمد ذلك على الأجهزة وساعات تشغيلها. استخدم حاسبة المنظومة في موقعنا لتقدير مبدئي، أو اطلب كشفاً مجانياً ليحدد مهندسنا الحجم الدقيق.' },
  { question: 'هل تعمل المنظومة في الشتاء والأيام الغائمة؟', answer: 'نعم، تنتج الألواح طاقة أقل في الأيام الغائمة، لذلك نصمم المنظومة مع هامش إضافي وبطاريات تغطي احتياجك.' },
  { question: 'ما مدة الكفالة؟', answer: 'تصل كفالة الألواح حتى 25 سنة على الأداء، والإنفرترات 5 سنوات، وبطاريات الليثيوم حتى 10 سنوات حسب النوع، إضافة لكفالة التركيب من البراء.' },
  { question: 'كم يستغرق التركيب؟', answer: 'المنظومات المنزلية تُركب عادة خلال يوم إلى يومين بعد الكشف والاتفاق، والمشاريع الكبيرة حسب حجمها.' },
  { question: 'هل يمكن إضافة بطاريات أو ألواح لاحقاً؟', answer: 'نعم، نصمم المنظومات بحيث تقبل التوسعة مستقبلاً مع الإنفرترات المناسبة.' },
  { question: 'هل تقدمون خدمة التقسيط؟', answer: 'تواصل معنا عبر الواتساب لمعرفة العروض وخيارات الدفع المتاحة حالياً.' },
].map((f, i) => ({ ...f, order: i }));

export const defaultTestimonials = [
  { name: 'أبو محمد', location: 'ريف دمشق', rating: 5, text: 'ارتحنا من الأمبيرات نهائياً. المنظومة شغالة من سنتين بدون أي مشكلة والفريق محترم جداً.' },
  { name: 'م. سامر', location: 'حلب', rating: 5, text: 'ركبوا لنا منظومة للمعمل، الشغل نظيف والمتابعة بعد التركيب ممتازة.' },
  { name: 'أم خالد', location: 'حمص', rating: 4, text: 'التعامل سريع عبر الواتساب وشرحوا لنا كل شي قبل التركيب. أنصح فيهم.' },
].map((t, i) => ({ ...t, order: i }));
