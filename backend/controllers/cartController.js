const Cart = require("../models/Cart");

// Get Cart

exports.getCart = async (req,res)=>{

try{

const cart = await Cart.find({
  user: req.user.id,
}).populate("product");

const totalPrice = cart.reduce((total, item) => {
  return total + item.product.price * item.quantity;
}, 0);

res.json({
  items: cart,
  totalPrice,
});

}catch(err){

res.status(500).json({message:err.message});

}

};


// Add To Cart

exports.addToCart = async (req,res)=>{

try{

const {productId,quantity}=req.body;

let cartItem = await Cart.findOne({
user:req.user.id,
product:productId
});

if(cartItem){

cartItem.quantity+=quantity;

await cartItem.save();

}
else{

cartItem=await Cart.create({

user:req.user.id,
product:productId,
quantity

});

}

// Get updated cart
const updatedCart = await Cart.find({
  user: req.user.id,
}).populate("product");

// Calculate total price
const totalPrice = updatedCart.reduce((total, item) => {
  return total + item.product.price * item.quantity;
}, 0);

// Send updated cart back to frontend
res.json({
  items: updatedCart,
  totalPrice,
});

}catch(err){

res.status(500).json({

message:err.message

});

}

};

// Update Cart Item

exports.updateCartItem = async (req, res) => {

  try {

    const { productId, quantity } = req.body;

    await Cart.findOneAndUpdate(
      {
        user: req.user.id,
        product: productId,
      },
      {
        quantity,
      },
      {
        new: true,
      }
    );

    const updatedCart = await Cart.find({
      user: req.user.id,
    }).populate("product");

    const totalPrice = updatedCart.reduce((total, item) => {
      return total + item.product.price * item.quantity;
    }, 0);

    res.json({
      items: updatedCart,
      totalPrice,
    });

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });

  }

};


// Clear Cart

exports.clearCart = async (req, res) => {

  try {

    await Cart.deleteMany({
      user: req.user.id,
    });

    res.json({
      items: [],
      totalPrice: 0,
    });

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });

  }

};


// Remove Item

exports.removeItem = async (req, res) => {

  try {

    await Cart.findOneAndDelete({
      user: req.user.id,
      product: req.params.id,
    });

    const updatedCart = await Cart.find({
      user: req.user.id,
    }).populate("product");

    const totalPrice = updatedCart.reduce((total, item) => {
      return total + item.product.price * item.quantity;
    }, 0);

    res.json({
      items: updatedCart,
      totalPrice,
    });

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });

  }

};

