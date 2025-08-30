const mongoose = require("mongoose");


module.exports = ()=>{
const params = {
    useNewUrlParser:true,
    useUnifiedTopology:true
};
try {
    mongoose.connect(process.env.DB,params);
    console.log("DB is Connected");
} catch (error) {
    console.log(error);
    console.log("DB is NOT Connected");
    
}
}