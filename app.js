
let map=L.map('map').setView([-7.2575,112.7521],10);
let marker=null;
let forecastData=[];

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18}).addTo(map);

map.on('click',e=>setLocation(e.latlng.lat,e.latlng.lng));

document.getElementById('gpsBtn').onclick=getGPS;
document.getElementById('searchBtn').onclick=searchLocation;

function setLocation(lat,lon){
if(marker)map.removeLayer(marker);
marker=L.marker([lat,lon]).addTo(map);
map.setView([lat,lon],12);
loadWeather(lat,lon);
}

function getGPS(){
navigator.geolocation.getCurrentPosition(pos=>{
setLocation(pos.coords.latitude,pos.coords.longitude);
});
}

async function searchLocation(){
const q=document.getElementById('locationInput').value;
const url=`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
const res=await fetch(url);
const data=await res.json();
if(!data.length){alert("Lokasi tidak ditemukan");return;}
setLocation(parseFloat(data[0].lat),parseFloat(data[0].lon));
}

async function loadWeather(lat,lon){

const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=3&hourly=temperature_2m,pressure_msl,wind_speed_10m,wind_direction_10m,cloud_cover,precipitation,relative_humidity_2m`;

const res=await fetch(url);
const data=await res.json();

forecastData=createForecast(data.hourly);
renderForecast();

}

function moonPhase(date){

const lp=2551443;
const newMoon=new Date(Date.UTC(1970,0,7,20,35,0));
const phase=((date.getTime()-newMoon.getTime())/1000)%lp/lp;

return phase;

}

function createForecast(hourly){

const now=new Date();
let start=0;

for(let i=0;i<hourly.time.length;i++){
if(new Date(hourly.time[i])>=now){start=i;break;}
}

const list=[];

for(let i=start;i<start+48;i++){

const temp=hourly.temperature_2m[i];
const pressure=hourly.pressure_msl[i];
const wind=hourly.wind_speed_10m[i];
const cloud=hourly.cloud_cover[i];

let score=50;

if(temp>=24&&temp<=30)score+=10;
if(pressure>=1012&&pressure<=1018)score+=10;
if(wind>=3&&wind<=12)score+=8;
if(cloud>=30&&cloud<=70)score+=6;

list.push({
label:new Date(hourly.time[i]).toLocaleTimeString('id-ID',{hour:'2-digit'}),
temp,pressure,wind,cloud,
score:Math.max(5,Math.min(100,score))
});

}

return list;

}

function renderForecast(){

const cur=forecastData[0];

document.getElementById('score').textContent=cur.score+"%";

document.getElementById('weatherNow').innerHTML=`
<div>Suhu ${cur.temp}°C</div>
<div>Tekanan ${cur.pressure}</div>
<div>Angin ${cur.wind} km/h</div>
<div>Awan ${cur.cloud}%</div>
`;

document.getElementById('moonInfo').innerHTML=`
<div>Moon phase value: ${moonPhase(new Date()).toFixed(2)}</div>
<div>Moon illumination mempengaruhi feeding time</div>
`;

document.getElementById('tips').innerHTML=`
<div>Gunakan lure natural saat air jernih</div>
<div>Gunakan lure terang saat air keruh</div>
<div>Cari struktur: rumput, karang, drop-off</div>
`;

document.getElementById('forecast').innerHTML=forecastData.map(f=>`
<div class="forecast-item">${f.label}:00 - ${f.score}%</div>
`).join('');

drawChart();

}

function drawChart(){

const canvas=document.getElementById('chart');
const ctx=canvas.getContext('2d');

ctx.clearRect(0,0,canvas.width,canvas.height);

ctx.beginPath();

forecastData.forEach((f,i)=>{

const x=i*15+20;
const y=180-(f.score*1.2);

if(i===0)ctx.moveTo(x,y);
else ctx.lineTo(x,y);

});

ctx.strokeStyle="#34d399";
ctx.lineWidth=3;
ctx.stroke();

}
