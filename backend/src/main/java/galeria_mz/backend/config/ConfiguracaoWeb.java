package galeria_mz.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

@Configuration
public class ConfiguracaoWeb implements WebMvcConfigurer {

    @Value("${app.uploads.pasta}")
    private String pasta;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String local = Path.of(pasta).toAbsolutePath().normalize().toUri().toString();
        if (!local.endsWith("/")) local += "/";
        registry.addResourceHandler("/uploads/**").addResourceLocations(local);
    }
}