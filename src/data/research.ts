import raw from './research/issues.json' with { type:'json' };
import paper from './research/paper.json' with { type:'json' };
export const issues=raw.map(item=>{
  const reads=item.buckets.reduce((sum,n)=>sum+n,0);
  const gross=item.rate*item.paid/100000;
  return {...item,reads,gross,share:item.paid/reads*100,ratio:reads/item.referrals,
    pdf:'/pdf/state-of-the-bots-'+item.slug+'.pdf',
    csv:'/reports/'+item.slug+'.csv',path:'/reports/'+item.slug,
  };
});
export type Issue=typeof issues[number];
export const format=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2});
export const money=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
export const whitepaper={...paper,tasks:paper.tasks as [string,number,number,number,number][],pdf:'/pdf/agent-sites.pdf'};
export const methodology='Each issue uses a fictional 30-day window split into six five-day periods. A read is a successful retrieval of an eligible page. A referral is an attributed incoming visit. Licensed reads are the subset covered by the sample paid offer. The examples describe different scenarios and cannot establish a market trend.';
export const tableFor=(issue:Issue)=>[
  ['Successful AI reads',format(issue.reads)],['Attributed visits',format(issue.referrals)],
  ['Reads per referral',format(issue.ratio)],['Licensed reads',format(issue.paid)],
  ['Share of reads licensed',format(issue.share)+'%'],['Rate per 1,000 reads',money(issue.rate/100)],
  ['Illustrative gross revenue',money(issue.gross)],
];
