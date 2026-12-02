export default function Home() {
  return (
    <section className="w-full">
      <section className="hero-container">
        <h1 className="home-page-title">Success starts with a great product</h1>
        <p className="home-page-subtitle">Morbi leo tortor, fermentum sed orci vitae, tempor auctor turpis. Fusce bibendum accumsan fringilla. Nulla aliquam luctus sem, at posuere nibh lobortis et.</p>
      </section>
      <section className="video-container">
        <h2 className="video-container-title">Unlock The Potential</h2>
        <p className="video-container-subtitle">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer est tellus, pulvinar ac iaculis vel, varius eu arcu. Integer id lectus posuere nisi dignissim gravida at ac justo. Ut nec dui rutrum, cursus mauris sed integer eu vel.</p>
      </section>

      <section className="product-analytics-container">
        {/* eslint-disable-next-line @next/next/no-img-element -- external SVG; next/image does not optimize SVGs */}
        <img src="https://d9hhrg4mnvzow.cloudfront.net/templates.unbounce.com/o-saas/55cdb4b5-o-saas-product-shot.svg" alt="" />
        
        <section className="px-3">
        <h2 className="product-analytics-container-title">Product analytics answers your questions</h2>
        <p className="product-analytics-container-subtitle">Maecenas varius nunc a odio ultrices, non consectetur nunc scelerisque. Mauris nec condimentum est, id eleifend orci.</p>
        
        <section className="product-analytics-feature">
          <h3 className="product-analytics-feature-title">Better understand you customers</h3>
          <p className="product-analytics-feature-subtitle">Explain the features and what it acompolishes. What does your company offer that will improve or solve a problem?</p>
        </section>  
        
        <section className="product-analytics-feature">
          <h3 className="product-analytics-feature-title">Improve acquisition</h3>
          <p className="product-analytics-feature-subtitle">Lacinia condimentum lectus dolor viverra nunc. Mauris quis condimentum orci. Curabitur hendrerit, felis vitae.</p>
        </section>
        
        <section className="product-analytics-feature">
          <h3 className="product-analytics-feature-title">Drive customer retention</h3>
          <p className="product-analytics-feature-subtitle">Curabitur quis purus congue ante interdum mattis sit amet at ante. Nulla volutpat, magna quis convallis tristique.</p>
        </section>
        </section>

      </section>
    </section>
    
  );
}
