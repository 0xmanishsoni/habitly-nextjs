import {readFileSync} from 'node:fs';
import pages from '../../data/pages.json';
import {notFound} from 'next/navigation';
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(pages).map(key=>({slug:key==='home'?[]:key.split('__')}))}
async function lookup(params){const {slug}=await params;return pages[slug?.join('__')||'home']??notFound()}
export async function generateMetadata({params}){const page=await lookup(params);return {title:page.title}}
export default async function Page({params}){
 const page=await lookup(params);
 return <main id="main" tabIndex="-1" className="overflow-x-clip outline-none">{page.files.map(file=><div style={{display:'contents'}} key={file} dangerouslySetInnerHTML={{__html:readFileSync('content/'+file,'utf8')}}/>)}</main>;
}
