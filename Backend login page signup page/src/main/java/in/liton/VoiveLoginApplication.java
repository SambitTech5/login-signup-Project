package in.liton;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class VoiveLoginApplication {

	public static void main(String[] args) {
		SpringApplication.run(VoiveLoginApplication.class, args);
	}

}
