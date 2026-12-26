import './Projects.css';
import Promotional from '../../img/promotional-email.png';
import Newsletter from '../../img/newsletter-email.png';
import Transactional from '../../img/transactional-email.png';
import Operational from '../../img/operational-email.png';
import Cafe from '../../img/cafe.png';
import CurrencyConverter from '../../img/currencyconverter.png';
import { ProjectCard } from './Cards';
import LitText from '../LitText/LitText';

function Projects() {

   
 
    return (
      <div className='projects-component-container' id='projects'> 
          <h1 className="projects-h1 section-heading" data-text="Projects"><LitText text="Projects" delay={-2.4} /></h1>
          <div className='cards-flex-container'>
            <ProjectCard
                image="path/to/image2.jpg"
                title="Project 1"
                body="Description for project 1."
                author="John Doe"
                date="25/05/23"
            />

            <ProjectCard
                image={Cafe}
                title="Coffina Cafe"
                body="Responsive react based website made for a coffee shop."
            />

<ProjectCard
                image={CurrencyConverter}
                title="Currency Converter"
                body="Currency converter with advanced features created in using react, vite, chart.js and API integration."
            />

            <ProjectCard
                image={Promotional}
                title="The Amish Craftsman"
                body="Responsive promotional email for a furniture company."
            />
            <ProjectCard
                image={Newsletter}
                title="World Lens"
                body="Responsive newsletter email for a travel blog website."
            />
            <ProjectCard
                image={Transactional}
                title="Shopping"
                body="Responsive transactional email after a purchase from an E-commerce website."
            />
            <ProjectCard
                image={Operational}
                title="Owl Security"
                body="Responsive operational email for resetting user's password."
            />
          
            <ProjectCard
                image="path/to/image2.jpg"
                title="Project 2"
                body="Description for project 2."
            />
         
          </div>
      </div>
    );
  }
  
  export default Projects;