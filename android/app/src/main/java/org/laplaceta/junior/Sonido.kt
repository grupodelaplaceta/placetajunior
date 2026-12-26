package org.laplaceta.junior

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.SoundPool
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Calendar

/** La música y los sonidos de la web (public/sounds), con las mismas reglas de día y noche. */
object Sonido {
    var musica by mutableStateOf(true)
        private set
    var efectos by mutableStateOf(true)

    private const val VOLUMEN = 0.4f
    private lateinit var contexto: Context
    private var toques: SoundPool? = null
    private val cargados = mutableMapOf<String, Int>()
    private var cancion: MediaPlayer? = null
    private var nombre = ""
    private var delante = false
    /** En las pantallas de la web suena la música de la propia actividad. */
    private var enLaWeb = false

    private val atributos = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()

    fun preparar(c: Context, musica: Boolean, efectos: Boolean) {
        contexto = c.applicationContext
        this.musica = musica
        this.efectos = efectos
        if (toques != null) return
        val nuevo = SoundPool.Builder().setMaxStreams(4).setAudioAttributes(atributos).build()
        listOf("clic", "pop", "abrir", "exito", "error", "victoria").forEach { n ->
            runCatching { contexto.assets.openFd("$n.wav").use { cargados[n] = nuevo.load(it, 1) } }
        }
        toques = nuevo
    }

    fun efecto(n: String) {
        if (efectos) cargados[n]?.let { toques?.play(it, 0.8f, 0.8f, 1, 0, 1f) }
    }

    fun ponerMusica(si: Boolean) {
        musica = si
        revisar()
    }

    fun web(dentro: Boolean) {
        enLaWeb = dentro
        revisar()
    }

    fun alPrimerPlano() {
        delante = true
        revisar()
    }

    fun pausar() {
        delante = false
        revisar()
    }

    private fun revisar() {
        if (!delante || !musica || enLaWeb) {
            cancion?.takeIf { it.isPlaying }?.pause()
            return
        }
        val hora = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val toca = if (hora in 7..20) "Charcos.mp3" else "Luna.mp3"
        if (toca == nombre) {
            cancion?.takeIf { !it.isPlaying }?.start()
            return
        }
        // Si ya se está escuchando otra cosa en el móvil, no se pisa
        if ((contexto.getSystemService(Context.AUDIO_SERVICE) as AudioManager).isMusicActive) return
        cancion?.release()
        cancion = runCatching {
            MediaPlayer().apply {
                setAudioAttributes(atributos)
                contexto.assets.openFd(toca).use { setDataSource(it.fileDescriptor, it.startOffset, it.length) }
                isLooping = true
                setVolume(VOLUMEN, VOLUMEN)
                prepare()
                start()
            }
        }.getOrNull()
        nombre = if (cancion != null) toca else ""
    }
}
