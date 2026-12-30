const reader=(()=>{
const player=new Audio()
const script=["", "Hi, little helper! What shall we do together today?", "Tap the silly germ to wash your hands, or the smiling tooth to brush your teeth.", "Want to put toys away? Tap the lion. If you’re getting sleepy, tap the moon.", "Oops, the camera needs a little help. Can you ask a grown-up? We can play by touch, too.", "Ready to play detective? Let’s pretend we have a magic magnifying glass! Ask a grown-up to pick dirty or clean.", "Can you show me your hand? Spread your fingers wide. There you go! Hold it inside the circle.", "Let’s try a picture instead. Ask a grown-up to take a photo of your hand, or choose one you already have.", "Oh my! Who’s wiggling on your hand? Tap a little germ to meet it, or tap the big button to wash them away.", "Ah... ah... achoo! Hi, I’m Achoo, a cold virus. I can give you a runny nose. Can you pretend to sneeze into your elbow?", "Hello! I’m Wiggles. I’m a kind of E. coli bacteria. I can come from poop and make your tummy hurt. Can you wiggle your fingers like me?", "Psst! I’m Bunchy. I’m a kind of staph bacteria. I like to sneak into cuts and make them sore. Can you spot my little bunch of bubbles?", "Hi there! I’m Beady. I’m a kind of strep bacteria. I can give you a sore throat. See how my little beads line up?", "Uh-oh! I’m Queasy, a norovirus. I can make you throw up. Know what helps wash me away? Soap and water!", "I’m Fuzzy! I’m a kind of mold. I grow fuzzy patches on old food. Can you find my fuzzy edges?", "Bloop, bloop! I’m Gloop, an amoeba. I live in dirty water. Can you make a funny bloop sound, too?", "Ready to send those silly germs down the drain? Wet your hands and add some soap. Tap the big button when you’re ready.", "Rub your palms. Make bubbles!", "Now scrub the backs of both hands.", "Wiggle between your fingers!", "Twist around each thumb.", "Scrub under your nails!", "You did it! Rinse off all those bubbles. Now dry your hands. Want to check again? Tap the big button.", "Look at those sparkles! Give me a big, clean high five. Ready? High five!", "Oh, look! Little bugs are hiding on these teeth. Can you brush them away with your finger?", "Got your real toothbrush? Tap yellow to see yourself in the mirror, or tap white to start the timer.", "Slide your finger over the bugs. Can you make every tooth sparkle?", "You’re halfway there! Can you find the bugs hiding in the corners?", "Every single bug is gone! Show me your biggest, brightest smile. Want another turn? Tap yellow.", "Can you fit your smile inside the white mouth? Give it a little wiggle. Ready to brush?", "Let’s start at the top, on the left. Little circles, nice and gentle.", "Can you reach the very last tooth at the back? Give it a little brush, too.", "Time to switch sides! Stay on top, and move over to the right.", "Let’s get the inside of those teeth, too. Your toothbrush knows the way!", "Halfway there! Now let’s go downstairs to the bottom teeth on the left.", "Can you feel the bumpy bits where you chew? Brush along those, too.", "One more side! Bottom teeth, on the right. You’ve got this.", "Almost there! Let’s give those back teeth one last gentle brush.", "Taking a little break? That’s okay. Tap yellow when you’re ready to keep going.", "Two whole minutes! Put your toothbrush down and show me that sparkling smile. Tap yellow if you’d like to play again.", "I’ve got a safari mission for you! Can you spot four toys on the floor? Pick one. What color is it? Tap that color.", "Now point to your second toy. What color do you see? It’s okay to pick the same color again.", "That’s two! Let’s find number three. Can you say its color out loud, then tap it?", "One more to go! Which toy did you choose? Tap its color.", "Four toys, four little missions! Tap yellow to hunt with the camera. Or tap the white button next to it to play on the screen.", "See those baskets? Pick a toy and slide it into a basket that matches its color.", "Oh! The toys moved! Can you find their baskets again?", "That’s a match! Which toy wants to go home next?", "Oops, that basket’s a different color. Look at your toy again. Which basket looks just like it?", "That basket already has a toy. Can you find an empty one with the same color?", "Can you show me the color inside the circle? Hold it steady for a moment.", "There it is! Now put that toy where it belongs. Tap yellow when it’s tucked away.", "Two toys the same color! Can you find the other one? Point the camera at it, then tap yellow.", "Let’s count the toys you put away. One, two, three, four! You did it! Give yourself a big pat on the back.", "Can you find your red toy? Show me the red part inside the circle.", "Can you find your orange toy? Show me the orange part inside the circle.", "Can you find your yellow toy? Show me the yellow part inside the circle.", "Can you find your green toy? Show me the green part inside the circle.", "Can you find your blue toy? Show me the blue part inside the circle.", "Can you find your purple toy? Show me the purple part inside the circle.", "Can you find your pink toy? Show me the pink part inside the circle.", "Can you find your brown toy? Show me the brown part inside the circle.", "Can you find your white toy? Show me the white part inside the circle.", "Can you find your gray toy? Show me the gray part inside the circle.", "Can you find your black toy? Show me the black part inside the circle.", "Can you find your teal toy? Show me the teal part inside the circle.", "Can you tap the red basket?", "Can you tap the orange basket?", "Can you tap the yellow basket?", "Can you tap the green basket?", "Can you tap the blue basket?", "Can you tap the purple basket?", "Can you tap the pink basket?", "Can you tap the brown basket?", "Can you tap the white basket?", "Can you tap the gray basket?", "Can you tap the black basket?", "Can you tap the teal basket?", "Look up at the sky. Someone’s getting sleepy. Can you help Teddy light the stars? Tap the one that’s glowing.", "One little star! Can you find the next one?", "Two stars are shining. Where’s number three?", "Look at the little trail you’re making. Tap the next glowing star.", "Just one more. Can you light it up for Teddy?", "Teddy has a question for you. Did you put on your pajamas? Tap yellow for yes, or white for not yet.", "That’s okay. Go find your coziest pajamas. Teddy and I will wait right here. Tap yellow when you’re ready.", "Look! Teddy’s wearing pajamas, too. Did you get your bed ready for sleep? Tap yellow for yes, or white for not yet.", "Let’s make it cozy. Give your pillow a little fluff. Smooth out your blanket. Tap yellow when your bed is ready.", "Is your blanket nice and cozy? Pull it up around you. Now slide Teddy’s blanket up to his chin.", "Let’s take three slow breaths together.", "Breathe in.", "And slowly breathe out.", "In again.", "Let it out, nice and slow.", "One last breath in.", "And gently let it go.", "Teddy’s eyes are closing. Can you whisper, “Goodnight, Teddy”? Then tap the yellow button.", "Would you like to turn off Teddy’s lamp? Tap the lamp for lights out, or tap white to leave it glowing.", "The stars are keeping watch. Goodnight, little star. Sweet dreams.", "We’ll leave a little glow for Teddy. Goodnight, little star. Sweet dreams."]
const root=document.getElementById('start')?'../voice/':'voice/'
let clips=[]
const synth=window.speechSynthesis
const get=k=>{try{return localStorage.getItem('wins-'+k)}catch{}}
const set=(k,v)=>{try{localStorage.setItem('wins-'+k,v)}catch{}}
let active=get('voice')!=='off',favorite=get('narrator')||'',last='',soft=false,token=0,timer,blocked=false
const supported=!!(synth&&window.SpeechSynthesisUtterance)
function voices(){
const rank=v=>(v.name===favorite?1000:0)+(/natural|premium|enhanced|neural/i.test(v.name)?100:0)+(/ava|samantha|aria|jenny|zoe|serena|google us english/i.test(v.name)?30:0)+(/^en-US/i.test(v.lang)?10:0)+(v.default?2:0)
return supported?synth.getVoices().filter(v=>/^en\b/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a)):[]
}
function cancel(){token++;clearTimeout(timer);player.onended=null;player.pause();if(supported)synth.cancel()}
function sync(){
document.querySelectorAll('[data-mute]').forEach(b=>{b.textContent=active?'🔊':'🔇';b.setAttribute('aria-label',active?'Mute voice':'Enable voice');b.setAttribute('aria-pressed',String(active))})
document.querySelectorAll('[data-repeat]').forEach(b=>{b.textContent=blocked?'▶ Listen':'↺ Hear again';b.disabled=false;b.classList.toggle('listenNow',blocked)})
}
function cue(ids){
clips=[].concat(ids)
last=clips.map(id=>script[id]).join(' ')
soft=clips[0]>=78
play()
}
function recorded(){
cancel()
let pending=clips.slice(),stamp=token
function next(){
if(stamp!==token||!pending.length)return
const id=pending.shift()
player.src=root+String(id).padStart(3,'0')+'.mp3'
player.volume=soft?.8:1
player.onended=next
player.play().then(()=>{if(stamp===token){blocked=false;sync()}}).catch(e=>{
 if(stamp!==token)return
 if(e.name==='NotAllowedError'||!supported){blocked=true;sync();return}
 play(true)
})
}
next()
}
function play(fallback=false){
if(!active||document.hidden)return
if(!fallback&&clips.length&&(!favorite||!supported))return recorded()
if(!last||!active||!supported||document.hidden)return
const busy=synth.speaking||synth.pending
cancel()
const current=token
function read(auto){
if(current!==token||document.hidden)return
let u=new SpeechSynthesisUtterance(last),voice=auto?null:voices()[0]
if(voice)u.voice=voice
u.lang=voice?.lang||'en-US';u.pitch=1;u.rate=soft?.84:.94;u.volume=soft?.76:1
u.onstart=()=>{if(current===token){blocked=false;sync()}}
u.onerror=e=>{if(current!==token)return
if(voice&&e.error!=='not-allowed'){read(true);return}
blocked=true;sync()}
synth.speak(u)
}
if(busy)timer=setTimeout(()=>read(false),65);else read(false)
}
function speak(line,bed=false){
if(!line)return
clips=[];last=line;soft=bed;play()
}
function toggle(on){active=on;set('voice',on?'on':'off');sync();if(on)play();else cancel()}
function mount(host){
let box=document.createElement('div');box.className='voicebar'
box.innerHTML='<button type="button" data-repeat>↺ Hear again</button><button type="button" data-mute></button><button type="button" data-settings>Voice</button>'
host.append(box)
box.querySelector('[data-repeat]').onclick=()=>toggle(true)
box.querySelector('[data-mute]').onclick=()=>toggle(!active)
box.querySelector('[data-settings]').onclick=()=>{
let d=document.createElement('dialog');d.className='voices'
d.innerHTML='<label>English voice<select aria-label="English voice"></select></label><p>Jessica plays from this app. Other voices depend on your device.</p><button>Listen</button> <button>Done</button>'
document.body.append(d)
let list=d.querySelector('select')
function refresh(){
list.replaceChildren(new Option('Jessica · recorded',''))
for(let v of voices())list.add(new Option(v.name+' · '+v.lang,v.name))
list.value=favorite
if(list.selectedIndex<0)list.selectedIndex=0
}
refresh();synth?.addEventListener?.('voiceschanged',refresh)
list.onchange=()=>{favorite=list.value;set('narrator',favorite);toggle(true)}
d.querySelector('button').onclick=()=>toggle(true)
d.lastChild.onclick=()=>d.close()
d.onclose=()=>{synth?.removeEventListener?.('voiceschanged',refresh);d.remove()}
d.showModal()
}
sync()
}
if(supported)voices()
window.addEventListener('pagehide',cancel)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
return {mount,speak,cue,cancel,repeat:()=>toggle(true)}
})()
