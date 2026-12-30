package local.inventory.security;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.csrf.*;
import org.springframework.web.filter.OncePerRequestFilter;
@Configuration
public class LocalSecurity {
    // Local single-user application. No login screen; CSRF still required for write requests.
    @Bean
    UserDetailsService noLoginUsers(){return username->{throw new UsernameNotFoundException("Login is outside scope");};}
    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(a->a.requestMatchers("/api/items","/api/items/**").permitAll().anyRequest().denyAll())
            .csrf(c->c.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                       .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
            .addFilterAfter(new OncePerRequestFilter(){
                @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain) throws ServletException,IOException {
                    CsrfToken token=(CsrfToken)request.getAttribute(CsrfToken.class.getName());
                    if(token!=null)token.getToken();
                    chain.doFilter(request,response);
                }
            },CsrfFilter.class);
        return http.build();
    }
}
