import { Component } from '@angular/core'; // Decorador de componente de Angular
import { SearchFormComponent } from './features/search/search-form/search-form.component'; // Componente del formulario de búsqueda

@Component({
  selector: 'app-root', // Selector del componente raíz
  imports: [SearchFormComponent], // Importar componentes standalone necesarios
  templateUrl: './app.component.html', // Template HTML del componente
  styleUrl: './app.component.css' // Estilos del componente
})
export class AppComponent {
  title = 'linkedin-scraping';
}
