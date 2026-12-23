import type {APIRoute} from 'astro';
import {issues} from '../../data/research';

export const getStaticPaths=()=>issues.map(issue=>({params:{id:issue.slug}}));
export const GET:APIRoute=({params})=>{
  const issue=issues.find(item=>item.slug===params.id)!;
  const rows=[
    'issue,data_type,days_1_5,days_6_10,days_11_15,days_16_20,days_21_25,days_26_30,reads,referral_visits,paid_reads,usd_cents_per_thousand,gross_usd',
    [issue.slug,'illustrative',...issue.buckets,issue.reads,issue.referrals,issue.paid,issue.rate,issue.gross.toFixed(2)].join(','),
  ];
  return new Response(rows.join('\r\n')+'\r\n',{headers:{'Content-Type':'text/csv;charset=utf-8','Content-Disposition':'attachment; filename="'+issue.slug+'.csv"'}});
};
