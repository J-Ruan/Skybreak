// Mono field voices -> stereo bus. Command processing is kept outside the
// sample loop. All memory is bounded, preallocated and owned by this module.
#define COUNT 64
#define CHUNK 1024
#define RAM 2097152
#define PI 3.141592653589793
#define EXPORT __attribute__((visibility("default")))
typedef struct {
  unsigned id,offset,size;
  double start,index,step,hz,pan,gain,hzT,panT,gainT,x1,x2,y1,y2;
} Voice;
static Voice field[COUNT];
static float pcm[RAM],out[CHUNK*2];
static unsigned ended[COUNT],finished;
static double rate,decay;
#define GRID 2048
typedef struct {double s,c;} Pair;
static Pair anglesTable[GRID+1];
static void angles(void);
EXPORT float *init(double sr,double e){rate=sr;decay=e;angles();return pcm;}
EXPORT unsigned *events(void){return ended;}
EXPORT float *channels(void){return out;}
EXPORT int add(unsigned id,unsigned offset,unsigned size,double start,double step,double pan,double hz,double amp) {
  if(!id || offset>=RAM || size>=RAM-offset)return 0;
  for(int i=0;i<COUNT;i++)if(!field[i].id){
    field[i]=(Voice){id,offset,size,start,0,step,hz,pan,amp,hz,pan,amp,0,0,0,0};
    return i+1;
  }
  return 0;
}
EXPORT void stop(int i){if(i>0&&i<=COUNT)field[i-1].id=0;}
EXPORT void pose(int i,double pan,double hz,double amp){
  if(i>0&&i<=COUNT){
    Voice *v=field+i-1;
    v->panT=pan;v->hzT=hz;v->gainT=amp;
  }
}
// Arguments for cosine and sine are in [0,pi/2]. Horner expansion through
// x^15 avoids a transcendental call per channel and intermediate rounding.
static double series(double x){
  double a=x*x;
  return x*(1.-a*(1./6.-a*(1./120.-a*(1./5040.-a*(1./362880.-a*(1./39916800.-a*(1./6227020800.-a/1307674368000.)))))));
}
// Both the equal-power pan and lowpass use quadrature pairs. Rotate
// the nearest grid pair by the same small residual. At most pi/8192
// radians; the third-order remainder is below 1e-11 per coefficient.
static void angles(void){
  for(int j=0;j<=GRID;j++){
    const double u=PI*.5/GRID;
    anglesTable[j]=(Pair){series(j*u),series((GRID-j)*u)};
  }
}
static inline Pair quadrature(double phase){
  const unsigned j=(unsigned)(phase*(GRID*2./PI)+.5);
  const Pair v=anglesTable[j>GRID?GRID:j];
  const double r=phase-j*(PI*.5/GRID),m=1.-.5*r*r;
  return (Pair){v.s*m+v.c*r,v.c*m-v.s*r};
}
EXPORT int render(double frame,unsigned n){
  if(n>CHUNK)return -1;
  for(unsigned j=0;j<n;j++)out[j]=out[j+CHUNK]=0;
  finished=0;
  for(int i=0;i<COUNT;i++){
    Voice *v=field+i;
    if(!v->id||v->start>=frame+n)continue;
    unsigned begin=v->start>frame?(unsigned)__builtin_ceil(v->start-frame):0;
    if(begin>=n)continue;
    // Preserve the attack when a message arrives after the requested frame.
    double f=v->index;
    if(begin)f+=(frame+begin-v->start)*v->step;
    double x1=v->x1,x2=v->x2,y1=v->y1,y2=v->y2;
    double h=v->hz,p=v->pan,g=v->gain,oh=-1,op=-2;
    double ll=0,rr=0,b=0,a1=0,a2=0;
    const double step=v->step,ht=v->hzT,pt=v->panT,gt=v->gainT;
    const float *samples=pcm+v->offset;
    for(unsigned j=begin;j<n&&f<v->size;j++,f+=step){
      if(h!=oh){
        // Web Audio lowpass at -1 dB Q, bilinear transform with prewarping.
        const Pair vq=quadrature(h*(PI/rate));
        const double s=vq.s,c=vq.c,d=1.1220184543019633*s*c;
        const double norm=1./(1.+d);
        b=s*s*norm;a1=2.*(s*s-c*c)*norm;a2=(1.-d)*norm;oh=h;
      }
      if(p!=op){const Pair pq=quadrature((1.+p)*(PI*.25));ll=pq.c;rr=pq.s;op=p;}
      const unsigned k=(unsigned)f;
      double x=samples[k]+((double)samples[k+1]-samples[k])*(f-k);
      double y=b*(x+2.*x1+x2)-a1*y1-a2*y2;
      out[j]+=ll*y*g;out[j+CHUNK]+=rr*y*g;
      x2=x1;x1=x;y2=y1;y1=y;
      p=pt+decay*(p-pt);h=ht+decay*(h-ht);g=gt+decay*(g-gt);
    }
    if(f>=v->size){ended[finished++]=v->id;v->id=0;}
    else{
      v->x1=x1;v->x2=x2;v->y1=y1;v->y2=y2;v->index=f;
      v->pan=p;v->hz=h;v->gain=g;
    }
  }
  return finished;
}
