const experienceYears = '15+'

export const business = {
  name: 'WEAL WIRE NETTING',
  focus: 'Chain Link Fencing Solutions',
  tagline: 'Strong Fencing. Stronger Trust.',
  secondaryTagline: 'Built Strong. Built to Last.',
  foundedYear: 2011,
  experienceYears,
  experience: `${experienceYears} Years of Experience`,
  country: 'India',
  address: 'Bajanai Kovil Street, Panaiyur, Edaikazhinadu, Panaiyur, Tamil Nadu 603302',
  city: 'Panaiyur',
  mapUrl: 'https://maps.app.goo.gl/ETD6Fb9tGYUtHwYw5?g_st=aw',
}

export const proofPoints = [
  { value: business.experience, detail: `Established in ${business.foundedYear}` },
  { value: 'Manufacturer & Supplier', detail: 'Quality fencing materials manufacturer' },
  { value: 'Retail · Wholesale', detail: 'Individual and trade enquiries' },
  { value: 'Contract Work', detail: 'Discuss the site and scope with us' },
]

export const trustFactors = [
  { title: 'Established experience', description: 'A fencing manufacturer established in 2011.' },
  { title: 'Chain link focus', description: 'Chain link fencing solutions are the primary business offering.' },
  { title: 'Flexible enquiries', description: 'Retail, wholesale, dealer and contract enquiries are welcome.' },
  { title: 'Clear specifications', description: 'Product details are confirmed for the specific item and requirement.' },
]

export const pageSeo = {
  '/': {
    title: 'WEAL WIRE NETTING | Chain Link Fencing Solutions',
    description: 'WEAL WIRE NETTING provides chain link fencing solutions. Strong Fencing. Stronger Trust. Established in 2011.',
  },
  '/products': {
    title: 'Fencing Products | WEAL WIRE NETTING',
    description: 'Explore chain link wire netting, barbed wire, stay wire, binding wire and fencing stone from WEAL WIRE NETTING.',
  },
  '/services': {
    title: 'Fencing Services | WEAL WIRE NETTING',
    description: 'Explore fencing material supply and complete contract fencing installation services from WEAL WIRE NETTING.',
  },
  '/wholesale': {
    title: 'Wholesale Fencing Enquiries | WEAL WIRE NETTING',
    description: 'Contact WEAL WIRE NETTING for wholesale, dealer, distributor, contractor and bulk fencing enquiries.',
  },
  '/retail': {
    title: 'Retail Fencing Enquiries | WEAL WIRE NETTING',
    description: 'Ask WEAL WIRE NETTING about current fencing options for your property or project.',
  },
  '/about': {
    title: 'About WEAL WIRE NETTING | Established 2011',
    description: 'Learn about WEAL WIRE NETTING, established in 2011, its chain-link fencing, customer trust and material standards.',
  },
  '/projects': {
    title: 'Fencing Gallery | WEAL WIRE NETTING',
    description: 'Verified company fencing and installation photographs from WEAL WIRE NETTING.',
  },
  '/contact': {
    title: 'Contact WEAL WIRE NETTING | Fencing Enquiries',
    description: 'Contact WEAL WIRE NETTING about chain link fencing, product availability and project requirements.',
  },
}
