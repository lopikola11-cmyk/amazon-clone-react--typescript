import { useEffect, useState } from 'react';
import'../src/styles/pages/HomePage.css';
import'../src/styles/shared/header.css';
import { Header } from './utils/header';
import axios from 'axios';
import { ProductCard } from './productCard';
import type { Product } from "./orders.tsx";



export function HomePage() { 

 const [productGrid,setProductGrid]=useState <Product[]>([]);
  


  async function homePage(){  let response=await axios.get('api/products');

    return setProductGrid(response.data)
  };
 

useEffect( ()=>
 {     
 
  homePage();


},[]

)


    return(   
    <> 

     <title>HomePage</title>
<Header />

    <div className="home-page">
      <div className="products-grid">


{productGrid.map(product =>{ 

 return <ProductCard  product={product} key={product.id }   
/>;
 

}) 

}



    
      </div>
    </div></>

    )
}
