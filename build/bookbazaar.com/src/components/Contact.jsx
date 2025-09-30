

export default function Contact() {
  const phone = "01911223344";    
  const address = "Shop 22, New Market, Chittagong"; 

  return (
    <section style={{ textAlign: 'center', padding: '20px', borderTop: '1px solid #ccc' }}>
      <h2>Contact Us</h2>
      <p>Phone: {phone}</p>
      <p>Address: {address}</p>
    </section>
  );
}