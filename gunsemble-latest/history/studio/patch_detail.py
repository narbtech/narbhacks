# model detail pass
rep('function u6e(t){let e=new U;','function u6e(t){try{return gsxBcg(t)}catch(gsxE){}let e=new U;')
# blued steel read as blue plastic under the studio lights: closer to the blue-black of real bluing
rep('blued:{id:"blued",label:"Blued",color:"#1c2230",metalness:.9,roughness:.24,surface:"steel"}','blued:{id:"blued",label:"Blued",color:"#181b21",metalness:.9,roughness:.26,surface:"steel"}')
# bolt: the three gas rings sitting in their grooves (shown in the studio clip's gas ring check)
rep('return e.add("steelBright",Ft(X(-24,3.4,6.2,8.4,-2.2,2.2),90)),e.build()}',
    'return e.add("steelBright",Ft(X(-24,3.4,6.2,8.4,-2.2,2.2),90)),e.add("steelBright",it(6.8,6.02,-56.9,-55.6,0,0,48),it(6.8,6.02,-53.9,-52.6,0,0,48),it(6.8,6.02,-60.4,-59.1,0,0,48)),e.build()}')
