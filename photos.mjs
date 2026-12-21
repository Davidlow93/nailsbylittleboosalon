import sharp from 'sharp';
import {mkdir,readFile,rm} from 'node:fs/promises';
const {showServicePrices}=JSON.parse(await readFile(new URL('./visibility.json',import.meta.url),'utf8'));
const out='public/kl';
await mkdir(out,{recursive:true});
for(const name of ["hp1.png","hp2.png","hp3.png","hp4.png","hp5.png","menu 1.png","menu 2.png","menu 3.png","menu 4.png","boo.jpg","sy.jpg","py.jpg","kx.jpg","ivy.jpg","gs.jpg","jy.jpg","wj.jpg","sook-wei.webp","JZB1.jpg","qk3.jpg","jz1.jpg","sj1.jpg","dz1.jpg"]){
 const hero=name.startsWith('hp'), menu=name.startsWith('menu');
 if(menu && !showServicePrices){
   for(const prefix of ['', 'small-'])await rm(out+'/'+prefix+name+'.webp',{force:true});
   continue;
 }
 const image=sharp('assets/'+name).rotate();
 await image.clone().resize({width:hero?1680:menu?1600:640,withoutEnlargement:true}).webp({quality:menu?92:84}).toFile(out+'/'+name+'.webp');
 if(hero||menu)await image.clone().resize({width:hero?880:480,withoutEnlargement:true}).webp({quality:82}).toFile(out+'/small-'+name+'.webp');
}