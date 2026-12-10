/** Runs before paint to avoid a flash of the wrong theme or direction. */
export const bootScript = `try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark');if(localStorage.getItem('locale')==='ar'){d.lang='ar';d.dir='rtl'}}catch(e){}`;
