import React, { useEffect, useState } from "react";
import Product from "./Product";
import Summary from "./Summary";

const POS = ({navigation, route}) => {
    const [viewing, setViewing] = useState('product');
    const [items, setItems] = useState([]);

    if (viewing === "product") {
        return <Product 
            items={items} setItems={setItems}
            setViewing={setViewing}
        />
    }

    if (viewing === "summary") {
        return <Summary 
            items={items} setItems={setItems}
            setViewing={setViewing}
        />
    }
}

export default POS