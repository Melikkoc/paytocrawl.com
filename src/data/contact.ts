export const kinds=['demo','contact','feedback'] as const;
export type Kind=typeof kinds[number];
export const issueTypes=['Bug','Feature request','Question','Service issue','Other'];
export const productChoices=['Website','Analytics','Agent Site','Agent CMS','Bot Paywall','Content Controls','Licensed RAG','Scraper Audit','Network','Other'];
export const contactConfig = {
  demo:{
    title:'Book a demo',cta:'Request a demo',
    description:'Tell us who you are and where you work so we can tailor your walkthrough.',
    success:'Your demo request is saved. No appointment has been scheduled.',
  },
  contact:{
    title:'Contact us',cta:'Submit request',
    description:'Tell us about your site or the collection you want to explore.',
    success:'Your contact request is saved.',
  },
  feedback:{
    title:'Feedback',cta:'Submit feedback',
    description:'Report an issue, suggest a feature or ask a product question.',
    success:'Your feedback is saved.',
  },
};
export type Submission={kind:Kind; email:string; firstName:string; lastName:string; company:string; issue:string; details:string; product:string; topic:string};
const invalidCharacters=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/;
function field(raw:unknown,max:number,multiline=false){
  if(typeof raw!=='string'||raw.length>max||invalidCharacters.test(raw)||(!multiline&&/[\n\r]/.test(raw)))return;
  return raw.trim();
}
export function normalize(input:unknown):Submission|undefined {
  if(!input||typeof input!=='object'||Array.isArray(input))return;
  const body=input as Record<string,unknown>;
  if(typeof body.kind!=='string'||!kinds.some(k=>k===body.kind))return;
  const kind=body.kind as Kind;
  if(body.website!==undefined&&body.website!=='') return;
  const fields=['kind','email','website','key',...(kind==='feedback'?['issue','product','topic','details']:['firstName','lastName','company',...(kind==='contact'?['details']:[])])];
  if(Object.keys(body).some(k=>!fields.includes(k)))return;
  const email=field(body.email,254);
  if(!email||!/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email))return;
  const result={kind,email,firstName:'',lastName:'',company:'',topic:'',issue:'',details:'',product:''};
  if(kind==='feedback') {
    const topic=field(body.topic,40),product=field(body.product,45),issue=field(body.issue,140),details=field(body.details,1500,true);
    if(!topic||!product||!issue||!details||!issueTypes.includes(topic)||!productChoices.includes(product))return;
    return {...result,topic,product,issue,details};
  }
  const firstName=field(body.firstName,60),lastName=field(body.lastName,70),company=field(body.company,100),details=field(body.details??'',1500,true);
  if(!firstName||!lastName||!company||details===undefined)return;
  return {...result,firstName,lastName,company,details};
}
