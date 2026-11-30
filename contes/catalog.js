// The stories of the app, by series: shared by the app's home (app.html) and the class mode (classe.html).
// An episode with soon: 1 is shown in its series but cannot be opened.
export const SERIES = [
  { id: 'noel', fr: { name: 'Noël', d: 'Noël à vivre en BD : la naissance de Jésus, puis les mages et l’étoile.' }, en: { name: 'Christmas', d: 'Christmas as a comic to live: the birth of Jesus, then the wise men and the star.' },
    tales: [{ id: 'noel', img: 'noel/art/n0.jpg', min: 9, ep: 1, fr: { t: 'La plus belle nuit', s: 'la naissance de Jésus' }, en: { t: 'The most beautiful night', s: 'the birth of Jesus' } },
      { id: 'noel2', img: 'noel2/art/q7.jpg', min: 8, ep: 2, fr: { t: 'Les mages', s: 'et l’étoile' }, en: { t: 'The wise men', s: 'and the star' } }] },
  { id: 'lina', fr: { name: 'Lina', d: 'Une petite exploratrice, sa loupe et ses jumelles : chaque histoire est une enquête dans la nature.' }, en: { name: 'Lina', d: 'A little explorer with her magnifying glass and binoculars: every story is an investigation in nature.' },
    tales: [{ id: 'lina', img: 'lina/art/l10.jpg', min: 5, ep: 1, fr: { t: 'Lina', s: 'et les petites traces' }, en: { t: 'Lina', s: 'and the tiny tracks' } },
      { id: 'lina2', img: 'lina2/art/b5b.jpg', min: 6, ep: 2, fr: { t: 'Lina', s: 'et le papillon secret' }, en: { t: 'Lina', s: 'and the secret butterfly' } }] },
  { id: 'nala', fr: { name: 'Nala', d: 'Une petite astronaute et Bip, son robot en carton, partent explorer l’espace.' }, en: { name: 'Nala', d: 'A little astronaut and Bip, her cardboard robot, set off to explore space.' },
    tales: [{ id: 'nala', img: 'nala/art/k3.jpg', min: 6, ep: 1, fr: { t: 'Nala', s: 'et la fusée en carton' }, en: { t: 'Nala', s: 'and the cardboard rocket' } },
      { id: 'nala2', img: 'nala2/art/m6.jpg?v=2', min: 7, ep: 2, fr: { t: 'Nala', s: 'et la planète rouge' }, en: { t: 'Nala', s: 'and the red planet' } }] },
  { id: 'bible', fr: { name: 'La Bible en BD', d: 'Les grands récits de la Bible, à vivre en BD, avec un peu de science en chemin.' }, en: { name: 'Bible stories', d: 'The great stories of the Bible as comics, with a little science along the way.' },
    tales: [{ id: 'noe', img: 'noe/art/n5.jpg', min: 4, fr: { t: 'Noé', s: 'et l’arche' }, en: { t: 'Noah', s: 'and the ark' } },
      { id: 'jonas', img: 'jonas/art/j13.jpg', min: 9, fr: { t: 'Jonas', s: 'et le grand poisson' }, en: { t: 'Jonah', s: 'and the great fish' } }] },
];
