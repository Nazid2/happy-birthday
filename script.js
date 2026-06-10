const questions = [
  { q:"What’s my favourite thing to do?", a:["Sleeping 😴","Working out 💪"], correct:0, img:"assets/photo1.jpeg", msg:"Yep 😂 I would sleep 25 hours a day if that was possible.", wrongEmoji:"😴", wrongText:"Working out? Be serious please 😂" },
  { q:"What is my favourite food to eat?", a:["Tandoori 🍗","Biriyani 🍚"], correct:1, img:"assets/photo2.jpeg", msg:"Of course it’s biriyani. This was too easy 😌", wrongEmoji:"🍗", wrongText:"Tandoori is good... but biriyani is the boss." },
  { q:"What do I mostly do when I’m free?", a:["Watch anime 🎌","Scroll social media 📱"], correct:1, img:"assets/photo3.jpeg", msg:"Unfortunately, my screen time agrees with you 😂", wrongEmoji:"📱", wrongText:"My phone is literally exposing me right now." },
  { q:"What do I like most about you?", a:["Eyebrows ✨","Cheeks 😊"], correct:0, img:"assets/photo4.jpeg", msg:"Those eyebrows had no competition ❤️", wrongEmoji:"🤨", wrongText:"The eyebrows are the final answer. No debate." },
  { q:"Where do you think I want to go?", a:["Switzerland 🏔️","Japan 🇯🇵"], correct:1, img:"assets/photo5.jpeg", msg:"One day we’ll eat ramen in Japan 🍜❤️", wrongEmoji:"🗺️", wrongText:"Wrong destination. Redirecting to Japan..." }
];
let index=0, score=0, audioCtx, slideTimer;
const screens=['startScreen','quizScreen','resultScreen','slideshowScreen','candleScreen','finalScreen'].map(id=>document.getElementById(id));
const $=id=>document.getElementById(id);
function show(screen){screens.forEach(s=>s.classList.remove('active'));screen.classList.add('active');}
function loadQuestion(){const item=questions[index];show($('quizScreen'));$('questionText').textContent=item.q;$('questionCount').textContent=`Question ${index+1}/5`;$('scoreText').textContent=`Score: ${score}`;$('progressFill').style.width=`${(index/questions.length)*100}%`;$('answerButtons').innerHTML='';item.a.forEach((text,i)=>{const btn=document.createElement('button');btn.textContent=text;btn.onclick=()=>checkAnswer(i);$('answerButtons').appendChild(btn);});}
function checkAnswer(choice){const item=questions[index], ok=choice===item.correct;show($('resultScreen'));$('memoryWrap').classList.toggle('hidden',!ok);$('funnyBox').classList.toggle('hidden',ok);if(ok){score++;$('resultIcon').textContent='✅';$('resultTitle').textContent='Correct!';$('resultMessage').textContent=item.msg;$('memoryImage').src=item.img;playCute(index);}else{$('resultIcon').textContent='❌';$('resultTitle').textContent='Wronggg 😂';$('resultMessage').textContent='Try again in the next life. Joking 😂';$('wrongEmoji').textContent=item.wrongEmoji;$('wrongText').textContent=item.wrongText;playWrong(index);}$('scoreText').textContent=`Score: ${score}`;}
function startSlideshow(){show($('slideshowScreen'));let i=0;const imgs=questions.map(q=>q.img);function next(){if(i>=imgs.length){startCandle();return;}$('slideImage').classList.remove('show');setTimeout(()=>{$('slideImage').src=imgs[i];$('slideImage').classList.add('show');i++;slideTimer=setTimeout(next,1800);},250);}next();}
function startCandle(){clearTimeout(slideTimer);show($('candleScreen'));$('progressFill').style.width='100%';}
function finishQuiz(){startSlideshow();}
function tone(freq,dur,type='sine',vol=.12,delay=0){audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.start(t);o.stop(t+dur);}
let lastCute=-1;
function playCute(){
  const patterns=[
    [660,880,1100],       // happy pop
    [523,659,784],        // soft chime
    [784,988,1175],       // sparkle
    [587,740,880],        // cute ding
    [880,1175,1320],      // tiny celebration
    [740,988,1245],       // bell pop
    [698,1046,1396]       // magic sparkle
  ];
  let pick=Math.floor(Math.random()*patterns.length);
  if(pick===lastCute) pick=(pick+1)%patterns.length;
  lastCute=pick;
  patterns[pick].forEach((f,i)=>tone(f,.16,'sine',.11,i*.13));
}
function playWrong(n){const patterns=[[180,120],[220,160],[260,190],[300,140],[200,80]][n];patterns.forEach((f,i)=>tone(f,.25,'sawtooth',.09,i*.18));}
let micStream=null,micAnalyser=null,micData=null,blowFrame=null,blowPower=0,blownOut=false;
function showBirthdayPage(){if(blownOut)return;blownOut=true;$('flame').classList.add('out');playCute(4);$('micText').textContent='Candle blown out! Opening birthday surprise... 🎉';stopMic();setTimeout(()=>{const title=$('finalTitle'),msg=$('finalMessage');title.textContent=score===5?'5/5 — Ultimate Girlfriend Award 🏆':`${score}/5 — Birthday surprise unlocked ❤️`;msg.textContent=score===5?'You know me perfectly. Happy Birthday ❤️':'You still unlocked the surprise because you are special ❤️';show($('finalScreen'));const a=$('birthdayAudio'); if(a){a.volume=0.5; a.play().catch(()=>{});} confettiBurst();},1200);}
function stopMic(){if(blowFrame)cancelAnimationFrame(blowFrame);if(micStream)micStream.getTracks().forEach(t=>t.stop());micStream=null;}
async function startCandleChallenge(){blownOut=false;blowPower=0;$('flame').classList.remove('out');$('fallbackBtn').classList.remove('hidden');$('micBtn').textContent='Listening... blow now 🌬️';$('micText').textContent='Blow toward the microphone.';try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});micStream=stream;audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const source=audioCtx.createMediaStreamSource(stream);micAnalyser=audioCtx.createAnalyser();micAnalyser.fftSize=1024;source.connect(micAnalyser);micData=new Uint8Array(micAnalyser.fftSize);listenForBlow();}catch(e){$('micText').textContent='Microphone did not work. Use the tap button below instead.';$('micBtn').textContent='Try microphone again 🎤';}}
function listenForBlow(){micAnalyser.getByteTimeDomainData(micData);let sum=0;for(let i=0;i<micData.length;i++){const v=(micData[i]-128)/128;sum+=v*v;}const volume=Math.sqrt(sum/micData.length);if(volume>.105)blowPower+=14;else blowPower=Math.max(0,blowPower-1.8);blowPower=Math.min(100,blowPower);$('blowMeter').style.width=blowPower+'%';$('flame').style.transform=`translateX(-50%) scale(${Math.max(.55,1-blowPower/190)}) rotate(${blowPower/7}deg)`;if(blowPower>=100){showBirthdayPage();return;}blowFrame=requestAnimationFrame(listenForBlow);}
function confettiBurst(){for(let i=0;i<45;i++){const p=document.createElement('span');p.className='confetti';p.textContent=['❤️','✨','🎉','💖','🌸'][i%5];p.style.left=Math.random()*100+'vw';p.style.animationDelay=(Math.random()*0.5)+'s';document.body.appendChild(p);setTimeout(()=>p.remove(),3200);}}
$('startBtn').onclick=()=>{index=0;score=0;loadQuestion();};$('nextBtn').onclick=()=>{index++;index<questions.length?loadQuestion():finishQuiz();};$('skipSlideBtn').onclick=startCandle;$('micBtn').onclick=startCandleChallenge;$('fallbackBtn').onclick=showBirthdayPage;$('playAgainBtn').onclick=()=>{index=0;score=0;loadQuestion();};
