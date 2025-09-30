

export default function Contact() {
  const phone = "01712345678";   
  const address = "House 12, Road 5, Banani, Dhaka";

  return (
    <section style={{ textAlign: 'center', padding: '20px', borderTop: '1px solid #ccc' }}>
      <h2>Contact Us</h2>
      <p>Phone: {phone}</p>
      <p>Address: {address}</p>
    </section>
  );
}