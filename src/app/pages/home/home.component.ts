import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private currentSection = 'home';
  private observer: IntersectionObserver | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    this.initializeNavbarScroll(); // Add this line
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeComponents();
    }
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private initializeComponents(): void {
    // Small delay to ensure DOM is ready
    setTimeout(() => {
      this.initializeSmoothScrolling();
      this.initializeBackToTop();
      this.initializeSectionHighlighting();
      this.initializeMobileMenuAutoClose();
      this.initializeAccordion(); // Add this line
      this.initializeNavbarScroll(); // Add this line
      console.log('Components initialized successfully');
    }, 100);
  }

  private initializeSmoothScrolling(): void {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href')?.substring(1);
        const targetElement = document.getElementById(targetId || '');
        
        if (targetElement) {
          const navbarHeight = window.innerWidth <= 768 ? 80 : 100;
          const targetPosition = targetElement.offsetTop - navbarHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Close mobile menu if open
          const navbarCollapse = document.getElementById('navbarCollapse');
          if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            const bootstrapCollapse = new (window as any).bootstrap.Collapse(navbarCollapse);
            bootstrapCollapse.hide();
          }
        }
      });
    });
  }

  private initializeBackToTop(): void {
    const backToTopButton = document.querySelector('.back-to-top');
    
    if (backToTopButton) {
      window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
          backToTopButton.classList.add('show');
        } else {
          backToTopButton.classList.remove('show');
        }
      });

      backToTopButton.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }
  }

  private initializeSectionHighlighting(): void {
    const sections = document.querySelectorAll('section[id]');
    
    if (sections.length === 0) {
      console.warn('No sections found for highlighting');
      return;
    }

    // Create intersection observer with better options
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Update current section when it becomes visible
          const sectionId = entry.target.id;
          if (sectionId && entry.intersectionRatio > 0.1) {
            this.currentSection = sectionId;
            this.updateActiveNavLink();
          }
        }
      });
    }, {
      threshold: [0.1, 0.5],
      rootMargin: '-20% 0px -20% 0px' // Better detection zone
    });

    // Observe all sections
    sections.forEach(section => {
      if (this.observer) {
        this.observer.observe(section);
      }
    });

    // Also listen to scroll events for more responsive highlighting
    let scrollTimeout: any;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.checkCurrentSection();
      }, 50);
    });

    console.log(`Section observer initialized for ${sections.length} sections`);
  }

  private checkCurrentSection(): void {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + (window.innerHeight / 3);

    let activeSection = 'home';
    
    sections.forEach(section => {
      const sectionTop = (section as HTMLElement).offsetTop;
      const sectionHeight = (section as HTMLElement).offsetHeight;
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        activeSection = section.id;
      }
    });

    if (activeSection !== this.currentSection) {
      this.currentSection = activeSection;
      this.updateActiveNavLink();
    }
  }

  private updateActiveNavLink(): void {
    // Remove active class from all nav links
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link[data-section], .dropdown-item[data-section]');
    navLinks.forEach(link => {
      link.classList.remove('active');
    });

    // Add active class to current section's nav link
    const activeNavLink = document.querySelector(`.navbar-nav .nav-link[data-section="${this.currentSection}"], .dropdown-item[data-section="${this.currentSection}"]`);
    if (activeNavLink) {
      activeNavLink.classList.add('active');
    }

    // Special case for footer links
    const footerLinks = document.querySelectorAll('.footer-menu a[data-section]');
    footerLinks.forEach(link => {
      link.classList.remove('active');
      const section = link.getAttribute('data-section');
      if (section === this.currentSection) {
        link.classList.add('active');
      }
    });

    console.log(`Active section: ${this.currentSection}`);
  }

  private initializeMobileMenuAutoClose(): void {
    // Auto-close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      const navbarCollapse = document.getElementById('navbarCollapse');
      const navbarToggler = document.querySelector('.navbar-toggler');
      const target = e.target as HTMLElement;

      if (navbarCollapse && 
          navbarCollapse.classList.contains('show') && 
          !navbarCollapse.contains(target) && 
          !navbarToggler?.contains(target)) {
        const bootstrapCollapse = new (window as any).bootstrap.Collapse(navbarCollapse);
        bootstrapCollapse.hide();
      }
    });

    // Auto-close when clicking on nav links (mobile)
    const mobileNavLinks = document.querySelectorAll('.navbar-nav .nav-link, .dropdown-item');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 991) {
          const navbarCollapse = document.getElementById('navbarCollapse');
          if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            setTimeout(() => {
              const bootstrapCollapse = new (window as any).bootstrap.Collapse(navbarCollapse);
              bootstrapCollapse.hide();
            }, 100);
          }
        }
      });
    });
  }

  // Add this method to fix accordion behavior
  private initializeAccordion(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Wait for DOM to be ready
      setTimeout(() => {
        const accordionButtons = document.querySelectorAll('.accordion-button');
        
        accordionButtons.forEach(button => {
          button.addEventListener('click', (event) => {
            const target = event.target as HTMLButtonElement;
            const isExpanded = target.getAttribute('aria-expanded') === 'true';
            const targetId = target.getAttribute('data-bs-target');
            
            if (targetId) {
              const targetElement = document.querySelector(targetId);
              
              if (targetElement) {
                // Toggle the current item
                if (isExpanded) {
                  // Currently expanded, so collapse it
                  target.setAttribute('aria-expanded', 'false');
                  target.classList.add('collapsed');
                  targetElement.classList.remove('show');
                } else {
                  // Currently collapsed, so expand it
                  target.setAttribute('aria-expanded', 'true');
                  target.classList.remove('collapsed');
                  targetElement.classList.add('show');
                }
              }
            }
          });
        });
      }, 500);
    }
  }

  private initializeNavbarScroll(): void {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    // Add scroll event listener
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    });
  }
}
