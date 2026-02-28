const canvas = document.getElementById("fireCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 400;

let particles = [];

class Particle {
  constructor() {
    this.x = canvas.width/2 + (Math.random()-0.5)*220;
    this.y = canvas.height/2 + 80;
    this.size = Math.random()*10+5;
    this.speedY = Math.random()*-2-1;
    this.speedX = (Math.random()-0.5)*2;
    this.opacity = 1;
  }

  update(){
    this.y += this.speedY;
    this.x += this.speedX;
    this.opacity -= 0.02;
    this.size *= 0.97;
  }

  draw(){
    const gradient = ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.size);
    gradient.addColorStop(0,`rgba(255,255,200,${this.opacity})`);
    gradient.addColorStop(0.3,`rgba(255,140,0,${this.opacity})`);
    gradient.addColorStop(1,"rgba(255,0,0,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x,this.y,this.size,0,Math.PI*2);
    ctx.fill();
  }
}

function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  if(particles.length<90){
    particles.push(new Particle());
  }

  particles.forEach((p,i)=>{
    p.update();
    p.draw();
    if(p.opacity<=0) particles.splice(i,1);
  });

  requestAnimationFrame(animate);
}

animate();