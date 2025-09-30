

export default function Contact() {
  const phone = "01898765432";    
  const address = "Level 4, Block B, Dhanmondi, Dhaka";

  return (
    <section style={{ textAlign: 'center', padding: '20px', borderTop: '1px solid #ccc' }}>
      <h2>Contact Us</h2>
      <p>Phone: {phone}</p>
      <p>Address: {address}</p>
    </section>
  );
}