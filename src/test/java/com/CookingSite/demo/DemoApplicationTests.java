package com.CookingSite.demo;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
        "spring.ai.openai.base-url=https://api.openai.com/v1/",
        "spring.ai.openai.api-key=test-key",
        "spring.ai.openai.chat.model=gpt-4o-mini"
})
class DemoApplicationTests {

    @Test
    void contextLoads() {
    }
}
