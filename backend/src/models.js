import mongoose from 'mongoose';
const {Schema}=mongoose;
const portfolioSchema=new Schema({
  key:{type:String,unique:true,required:true,default:'main'},
  profile:{type:Schema.Types.Mixed,required:true},
  projects:{type:[Schema.Types.Mixed],default:[]},
  skills:{type:[Schema.Types.Mixed],default:[]},
  certifications:{type:[Schema.Types.Mixed],default:[]},
  experience:{type:[Schema.Types.Mixed],default:[]},
  posts:{type:[Schema.Types.Mixed],default:[]}
},{timestamps:true,minimize:false});
export const Portfolio=mongoose.model('Portfolio',portfolioSchema);
export const Admin=mongoose.model('Admin',new Schema({email:{type:String,required:true,unique:true,lowercase:true},passwordHash:{type:String,required:true,select:false}},{timestamps:true}));
export const Message=mongoose.model('Message',new Schema({name:String,email:String,subject:String,message:String,read:{type:Boolean,default:false}},{timestamps:true}));
export const Media=mongoose.model('Media',new Schema({filename:String,mime:String,bytes:Buffer},{timestamps:true}));
export const Visit=mongoose.model('Visit',new Schema({day:{type:String,required:true,unique:true},count:{type:Number,default:0}},{timestamps:true}));
