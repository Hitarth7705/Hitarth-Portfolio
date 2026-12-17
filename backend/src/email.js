import nodemailer from 'nodemailer';
export async function notifyContact(message) {
  const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASS,SMTP_FROM,CONTACT_TO}=process.env;
  if(!SMTP_HOST||!SMTP_USER||!SMTP_PASS||!CONTACT_TO)return;
  const port=Number(SMTP_PORT||587);
  const transport=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,auth:{user:SMTP_USER,pass:SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000});
  await transport.sendMail({from:SMTP_FROM||SMTP_USER,to:CONTACT_TO,replyTo:message.email,subject:'Portfolio contact: '+message.subject,text:`${message.name} (${message.email})\n\n${message.message}`});
}
