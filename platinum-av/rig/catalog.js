/* What the venues show and the setup builder offers. Edit names and lines here; the 3D model is chosen by the key.
   To be confirmed by the owner: which of these are owned, hired in or sold. max = the most one setup can hold. */
export const GROUPS = ['Sound', 'Video', 'Lighting', 'Event'];
export const ITEMS = {
  speaker: { group: 'Sound', name: 'Speaker on a stand', line: 'Clear sound for speeches and music.', max: 6 },
  sub: { group: 'Sound', name: 'Subwoofer', line: 'Adds the low end for a dance floor.', max: 4 },
  array: { group: 'Sound', name: 'Line array', line: 'Even sound from the front row to the back.', max: 2 },
  mic: { group: 'Sound', name: 'Wireless microphone', line: 'For toasts, vows and speeches.', max: 4 },
  wedge: { group: 'Sound', name: 'Stage monitor', line: 'Lets the people on stage hear themselves.', max: 4 },
  board: { group: 'Sound', name: 'Sound board', line: 'One place to mix every microphone and song.', max: 1 },
  led: { group: 'Video', name: 'LED video wall', line: 'A picture bright enough for daylight.', max: 1 },
  screen: { group: 'Video', name: 'Projector and screen', line: 'For slideshows and talks, up to 10 by 8 feet.', max: 2 },
  tv: { group: 'Video', name: 'TV on a stand', line: 'For smaller rooms and side views.', max: 3 },
  camera: { group: 'Video', name: 'Livestream camera', line: 'Turns and zooms by remote.', max: 3 },
  uplight: { group: 'Lighting', name: 'Uplight', line: 'LED light that washes a wall in your color.', max: 12 },
  mover: { group: 'Lighting', name: 'Moving light', line: 'A beam that sweeps the room.', max: 8 },
  truss: { group: 'Lighting', name: 'Lighting truss', line: 'Holds moving lights above the stage.', max: 1 },
  string: { group: 'Lighting', name: 'String lights', line: 'Warm bulbs over tables and dancing.', max: 1 },
  dj: { group: 'Event', name: 'DJ booth', line: 'A DJ and MC from start to finish.', max: 1 },
  booth: { group: 'Event', name: 'Photo booth', line: 'Guests take their own photos all night.', max: 1 },
  dance: { group: 'Event', name: 'Dance floor', line: 'A checkered floor in front of the DJ.', max: 1 },
  stage: { group: 'Event', name: 'Stage deck', line: 'Lifts the band, the speaker or the DJ.', max: 1 },
  podium: { group: 'Event', name: 'Podium', line: 'With its own microphone.', max: 1 },
};
export const ROOMS = { ballroom: 'Ballroom', meeting: 'Conference room', outdoor: 'Outdoors', church: 'Church or hall' };
export const PRESETS = {
  live: { name: 'Live stage', room: 'outdoor', items: { stage: 1, truss: 1, led: 1, array: 2, sub: 4, mover: 6, wedge: 3, mic: 1, board: 1 } },
  wedding: { name: 'Wedding', room: 'ballroom', items: { dance: 1, dj: 1, speaker: 2, uplight: 8, screen: 1, string: 1, booth: 1, mic: 1 } },
  meeting: { name: 'Conference', room: 'meeting', items: { stage: 1, led: 1, podium: 1, speaker: 2, mic: 1, camera: 1, board: 1 } },
  church: { name: 'Church system', room: 'church', items: { stage: 1, screen: 1, speaker: 2, podium: 1, wedge: 2, mic: 2, camera: 1, board: 1 } },
};
