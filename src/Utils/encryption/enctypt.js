//we will use crypto-js for encription , encrypt personal information for privace and you can return it again using decrypt   and those two functions which i created will be used across the project , so if you wanted to change the algorithm or anything , change it here not in all the application
import cryptojs from 'crypto-js'

export const encrypt = ({text,secretKey=process.env.ENCRYPTION_SECRET})=>{                                                                                  //here i passed the secret key as default value , so you dont need to pass it in each time
    return cryptojs.AES.encrypt(text,secretKey).toString();                                                                                                                         //to be stored as encrtypted string in the database
}

export const decrypt = ({encryptedText,secretKey=process.env.ENCRYPTION_SECRET})=>{
    return cryptojs.AES.decrypt(encryptedText,secretKey).toString(cryptojs.enc.Utf8);                                                                          //and here we add cryptojs.enc.Utf8 to return the value in the languages we know (arabic and english)
}