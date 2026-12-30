GERM SPOTTER
A pretend germ camera for kids. A grown-up picks Dirty or Clean, then points the camera at a hand or toy.


PUT IT ONLINE

There is nothing to build or install. Upload the files as they are.

Hostinger
  1. In hPanel, go to Websites > Dashboard > File Manager and open public_html.
  2. Upload germ-spotter.zip, right-click it, choose Extract, and name the folder germs.
  3. On your phone, open https://YOUR-DOMAIN/germs/

Netlify
  1. Open app.netlify.com/drop
  2. Drop the zip (or the unzipped folder) onto the page. It gives you the address.

The address must start with https. Phones only allow the live camera on a secure address.
On a plain http address the app can still use photos.


OPEN IT LIKE AN APP

iPhone: open the address in Safari, tap Share, then Add to Home Screen.
Android: open the address in Chrome, tap the menu, then Add to Home screen.


CHANGE THINGS

index.html   the words, colours and layout
germs.js     the germs. KINDS at the top holds each name, colour and what it says
app.js       the camera, magnifier and wash. STEPS holds the washing steps, EACH the seconds per step
icons/       the home screen icon
fonts/       the two typefaces
tracker/     finds hands in the picture, on the device itself. Leave this folder as it is


GOOD TO KNOW

It is pretend play. No camera can see real germs, so Clean does not mean hands are really clean.
Pictures are never recorded or sent anywhere. index.html only lets the page talk to its own site.
The first visit downloads about 10 MB, mostly the hand tracker.


LICENCES

Hand tracking: Google MediaPipe Hand Landmarker, Apache 2.0 (tracker/LICENSE.txt).
Typefaces: Bagel Fat One and Nunito, SIL Open Font License (fonts folder). Keep these files with the app.
