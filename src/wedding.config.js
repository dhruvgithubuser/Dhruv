// Everything a guest reads comes from this file. Replace the sample details with your own.
export const wedding = {
  sample: true, // set to false once the real details are in: it removes the "sample details" note

  bride: 'Ananya',
  groom: 'Arjun',
  brideParents: 'Smt. Kavita & Shri Rajesh Mehra',
  groomParents: 'Smt. Sunita & Shri Vikram Rathore',

  // Wedding ceremony, with the venue's UTC offset
  date: '2027-12-12T18:30:00+05:30',
  timeZone: 'Asia/Kolkata',

  // Photographs: put files in public/photos and name them here, e.g. 'photos/hero.jpg'.
  // While hero is null, a faceless illustration stands in for the couple.
  photos: {
    hero: null,
    heroFocus: '50% 30%', // the point to keep in view when the photo is cropped (their faces)
    gallery: [],          // e.g. [{ src: 'photos/1.jpg', alt: 'The couple in Jaipur' }]
  },

  venue: {
    name: 'Sample Palace Gardens',
    address: 'Lakeside Road, Udaipur, Rajasthan',
    mapsQuery: 'Udaipur, Rajasthan',
  },

  functions: [
    { key: 'mehendi', name: 'Mehendi', day: '2027-12-10', time: '4:00 pm', place: 'The courtyard', wear: 'Greens and florals' },
    { key: 'haldi', name: 'Haldi', day: '2027-12-11', time: '10:00 am', place: 'The poolside lawn', wear: 'Yellow, and nothing precious' },
    { key: 'sangeet', name: 'Sangeet', day: '2027-12-11', time: '7:30 pm', place: 'The durbar hall', wear: 'Dress to dance' },
    { key: 'vivah', name: 'Vivah', day: '2027-12-12', time: '6:30 pm', place: 'The lakeside mandap', wear: 'Traditional Indian' },
    { key: 'reception', name: 'Reception', day: '2027-12-13', time: '8:00 pm', place: 'The grand lawn', wear: 'Formal evening wear' },
  ],

  rsvpBy: '2027-11-15',
  // WhatsApp number that receives replies, country code first, digits only, e.g. '919800000000'
  whatsapp: '',
}
