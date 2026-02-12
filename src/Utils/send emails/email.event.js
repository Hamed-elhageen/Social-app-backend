    import EventEmitter from 'events'
    import generateHTML, { generateHTMLWithLink } from './generateHTML.js'
    import sendEmail from './sendMails.js';
    import Randomstring from 'randomstring';                                                                                      // simple package to create otp 
    import OTP from '../../DB/models/otp.model.js';
import { generateToken } from '../token/token.js';

//for otp
    const otpEmailEmitter= new EventEmitter();                                                                                    //emailEmitter is now an event , you can use with it on and emit
    otpEmailEmitter.on("sendEmail",async(email,subject)=>{                                                              // here i said : when you emit the event ("sendEmail") and give it an email and subject parameter parameter , this function will send and email to the user , and take care all that is done outside register(done in the background) so it will be so fast in the postman and increase the performance
    let otp=Randomstring.generate({length:4,charset:'numeric'})
    await OTP.findOneAndUpdate({email},{otp},{new:true,upsert:true})                                               // save the otp in the database with its email , and take care here  we used findOneAndUpdate +upsert:true , so if there is an email in otp model have otp code , update it , not to let more than one otp to make confusion , so we update the otp with that email , and if this email not found ,  we create it with the otp (upsert:true)
    let isSent = await sendEmail({to:email,subject,html:generateHTML(otp)});                                    // email is sent to the user
    })                                                                                                                                                     // all that will happen if the user emit the event sendEmail  =>otpEmailEmitter.emit("sendEmail",hamedragabmokhtar@gmail.com,reset password now)
    export default otpEmailEmitter;




//for link
    export const linkEmailEmitter= new EventEmitter();                                                                       //emailEmitter is now an event , you can use with it on and emit
    linkEmailEmitter.on("sendEmail",async(email,userId,subject,useCase)=>{                                                   // here i said : when you emit the event ("sendEmail") and give it an email ,userId,subject as parameter , this function will send and email to the user , and take care all that is done outside register(done in the background) so it will be so fast in the postman
    let token = generateToken({payload:{email,userId,useCase}})
    let link=`http://localhost:3200/user/${useCase}/${token}`                                                        //this link when the user click on it , by this he made a get request to this path and iam handeled it in a separate endpoint and take the token form the param and knew the user and make what you want now
    let isSent = await sendEmail({to:email,subject,html:generateHTMLWithLink(link)});                       //email is sent to the user
    })

