package com.skillbridge

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
open class SkillBridgeApplication

fun main(args: Array<String>) {
    runApplication<SkillBridgeApplication>(*args)
}
