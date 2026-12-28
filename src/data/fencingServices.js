export const serviceEnquiryTypes = [
  'Material Purchase',
  'Complete Fencing Installation',
  'Both Material Supply and Installation',
]

export const serviceWorkflowSteps = [
  {
    title: 'GATHER REQUIREMENTS',
    description: "Understand the customer's needs, fencing requirements and expectations.",
    icon: 'requirements',
  },
  {
    title: 'SITE MEASUREMENT',
    description: 'Measure the site dimensions, boundary length and fencing installation requirements.',
    icon: 'measurement',
  },
  {
    title: 'MATERIAL SUPPLY',
    description: 'Supply the required chain link wire, barbed wire, stay wire, binding wire and fencing materials based on property requirements.',
    icon: 'materials',
  },
  {
    title: 'LABOUR ARRANGEMENT',
    description: 'Arrange the required workforce for fencing projects undertaken on a contract basis.',
    icon: 'workers',
  },
  {
    title: 'FENCING INSTALLATION',
    description: 'Complete the fencing installation according to the agreed project scope.',
    icon: 'installation',
  },
]

export const serviceOfferings = [
  {
    id: 'material-supply',

    eyebrow: 'FENCING MATERIAL SUPPLY',
    title: 'Fencing Material Supply',
    description: 'Looking for fencing materials? Explore our range of fencing products and purchase the materials required for your project.',
    items: ['Chain Link Wire Netting', 'Barbed Wire', 'Stay Wire', 'Binding Wire', 'Fencing Stone'],
    action: 'Explore Our Products',
    href: '/#products',
    icon: 'materials',
  },
  {
    id: 'contract-installation',
    eyebrow: 'COMPLETE FENCING CONTRACT',
    title: 'Complete Fencing Installation',
    description: 'Looking for a complete fencing solution? Discuss your property requirements with us, including material supply, labour arrangement and fencing installation.',
    items: ['Requirement discussion', 'Site measurement', 'Material supply', 'Labour arrangement', 'Fencing installation'],
    action: 'Discuss Your Requirements',
    enquiryType: 'Complete Fencing Installation',
    icon: 'installation',
  },
]
