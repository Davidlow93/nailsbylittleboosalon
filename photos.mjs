import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
const out='public/kl';
await mkdir(out,{recursive:true});
for(const name of ["hp1.png","hp2.png","hp3.png","hp4.png","hp5.png","menu 1.png","menu 2.png","menu 3.png","menu 4.png","boo.jpg","sy.jpg","py.jpg","kx.jpg","ivy.jpg","gs.jpg","jy.jpg","wj.jpg","sook-wei.webp","JZB1.jpg","qk3.jpg","jz1.jpg","sj1.jpg","dz1.jpg"]){
 const hero=name.startsWith('hp'), menu=name.startsWith('menu');
 const image=sharp('assets/'+name).rotate();
 await image.clone().resize({width:hero?1680:menu?1600:640,withoutEnlargement:true}).webp({quality:menu?92:84}).toFile(out+'/'+name+'.webp');
 if(hero||menu)await image.clone().resize({width:hero?880:480,withoutEnlargement:true}).webp({quality:82}).toFile(out+'/small-'+name+'.webp');
}