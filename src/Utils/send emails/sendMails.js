import nodemailer from 'nodemailer'
//here establishing the main function which send emails using nodemailer            (the main function to only send email)
const sendEmail=async({to,subject,html})=>{
    const transporter=nodemailer.createTransport({
        host:'smtp.gmail.com',
        port:465,
        secure:true,
        auth:{
            user:process.env.EMAIL,
            pass:process.env.PASSWORD                                                      //app password in gmail
        }
    })
const info=await transporter.sendMail({
    from:`Social app <${process.env.EMAIL}>`,
    to,
    subject,
    html
})
return info.rejected.length==0?true:false;                                            //that means that if it returns true , that means that the email has been sent
}
export default sendEmail;
//now take care of a very important thing , i won't use this function directly in register for examble =>if i make the function directly in the register it will take time to send email which reduces the performance
//i will make and event and listen on it  , (using on) and inside this listening ,if it happened i will execute this function  .     this event will be triggered (using emit) in register for exambel and by this sending email function will be run in the background and wont take a time and increased the performance