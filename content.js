/* Everything you'll want to change is in this file.
   A video with id "golf" uses media/golf.mp4 (full video), media/golf.jpg (cover),
   media/golf-loop.mp4 (hover preview) and media/golf-dot.mp4 (tiny loop on the clock). */
const SITE = {
  /* Fill in what you want visitors to see. Anything left as '' stays hidden. */
  contact: {
    whatsapp: '254101211945',    // with country code, for example '254700000000'
    email: 'ronosen030@gmail.com',
    instagram: '',   // username only
    tiktok: '',      // username only
    youtube: 'https://www.youtube.com/@TheClipSurgeonTCS',     // full link
  },
  /* false: slices hold a still frame and a clip only plays when you point at it.
     true: all 12 clips on the clock play at once. */
  movingSlices: false,
  /* The clock has two faces of 12. The first video sits at 12 o'clock.
     "type" says what kind of edit it is. "shape" is 'wide' or 'square' if it isn't vertical. */
  am: [
    { id: 'golf', type: 'Real estate short' },
    { id: 'chumbaa', type: 'Portrait film' },
    { id: 'doomsday', type: 'Movie-style trailer' },
    { id: 'graduation', type: 'Graduation film' },
    { id: 'christmas', type: 'Illustrated animation' },
    { id: 'ksh', type: 'Money explainer' },
    { id: 'pool', type: 'Action camera edit' },
    { id: 'graduado', type: 'Graduation short' },
    { id: 'trading', type: 'Podcast clip' },
    { id: 'fauna', type: 'Beauty brand message' },
    { id: 'brain', type: 'Captioned explainer' },
    { id: 'canada', type: 'Career advice short' },
  ],
  pm: [
    { id: 'logo', type: 'Logo animation', shape: 'wide' },
    { id: 'bloopers', type: 'Blooper reel', credit: 'Music by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0' },
    { id: 'retouch', type: 'Photo retouch, screen recording', shape: 'wide' },
    { id: 'mboka', type: 'Event portrait' },
    { id: 'clips', type: 'Media explainer' },
    { id: 'ceremony', type: 'Event film excerpt', shape: 'wide' },
    { id: 'jean', type: 'Print shop ad' },
    { id: 'room202', type: 'Psychology explainer' },
    { id: 'grade', type: 'Colour grade, screen recording', shape: 'square' },
    { id: 'notice', type: 'Attention explainer' },
    { id: 'build', type: 'Intro build, screen recording' },
    { id: 'repeat', type: 'Memory explainer' },
  ],
};
