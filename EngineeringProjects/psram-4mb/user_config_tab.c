/******************** (C) COPYRIGHT 2023 HX ************************
* File Name          :
* Author             : 
* Version            : v1
* Date               : 08/24/2023
* Description        : 
***************************************************************************/
#include "../../app_common/inc/app_api.h"

ALIGNED(4) const USER_CFG_TAB_T user_cfg_tab[] =
{
	{ CONFIG_ID_YEAR,             2025},
	{ CONFIG_ID_MONTH,            1},
	{ CONFIG_ID_MDAY,             1},
	{ CONFIG_ID_WDAY,             4},
	{ CONFIG_ID_HOUR,             0},
	{ CONFIG_ID_MIN,              0},
	{ CONFIG_ID_SEC,              0},
	{ CONFIG_ID_LANGUAGE,         R_ID_STR_LAN_SCHINESE},
	{ CONFIG_ID_AUTOOFF,          R_ID_STR_COM_OFF},
	{ CONFIG_ID_SCREENSAVE,       R_ID_STR_COM_OFF},
	{ CONFIG_ID_FREQUNCY,         R_ID_STR_COM_50HZ},
	{ CONFIG_ID_ROTATE,           R_ID_STR_COM_OFF},
	{ CONFIG_ID_FILLIGHT,         R_ID_STR_COM_OFF},
	{ CONFIG_ID_RESOLUTION,       R_ID_STR_RES_FHD},
	{ CONFIG_ID_TIMESTAMP,        R_ID_STR_COM_ON},
	{ CONFIG_ID_MOTIONDECTION,    R_ID_STR_COM_OFF},
	{ CONFIG_ID_PARKMODE,         R_ID_STR_COM_OFF},
	{ CONFIG_ID_GSENSOR,          R_ID_STR_COM_MIDDLE},
	{ CONFIG_ID_KEYSOUND,         R_ID_STR_COM_ON},
	{ CONFIG_ID_IR_LED,           R_ID_STR_COM_OFF},
	{ CONFIG_ID_LOOPTIME,         R_ID_STR_TIM_3MIN},
	{ CONFIG_ID_AUDIOREC,         R_ID_STR_COM_ON},
	{ CONFIG_ID_EV,               R_ID_STR_COM_P0_0},
	{ CONFIG_ID_WBLANCE,          R_ID_STR_ISP_AUTO},
	{ CONFIG_ID_PRESLUTION,       R_ID_STR_RES_48M},
	{ CONFIG_ID_PFASTVIEW,        R_ID_STR_COM_OFF},
	{ CONFIG_ID_PTIMESTRAMP,      R_ID_STR_COM_ON},
	{ CONFIG_ID_PEV,              R_ID_STR_COM_P0_0},
	//{ CONFIG_ID_VOLUME,           R_ID_STR_COM_LOW},
	{ CONFIG_ID_THUMBNAIL,        R_ID_STR_COM_ON},
	{ CONFIG_ID_GSENSORMODE,      R_ID_STR_COM_ON},

	{ CONFIG_ID_SYSTEM_VOLUME,	  R_ID_STR_COM_VALUE_15},  //0~15
	{ CONFIG_ID_SREEN_BRIGHT,	  R_ID_STR_COM_VALUE_8}, //max R_ID_STR_COM_VALUE_8
	{ CONFIG_ID_CAPTURE_TIME,	  R_ID_STR_COM_OFF/*R_ID_STR_TIM_5SEC*/},
	{ CONFIG_ID_MAX,			  R_STR_MAX}
};
 
BOOT_DATA_KEPT_SECTION 
HARDWARE_SETUP_T hardware_setup = {
	.sys_clk				= APB_CLK,
	.pll_clk				= PLL_CLK,
	.pll1_clk				= PLL1_CLK, 
	.psram_clk_src			= PSRAM_CLK_SRC_SEL,
	.psram_ddr_clk			= PSRAM_PLL_DDR_CLK,//只能PLL_CLK或PLL1_CLK的整数分频
	.psram_type_sel         = PSRAM_CURRENT_TYPE_SEL,
	.use_xosc				= USER_USE_XOSC,
	.use_vddcore            = USER_USE_VDDCORE,
	.boot_spiflash_div		= SYS_SPI_BAUD,//((PLL_CLK/2) / (BOOT_SPI_BAUDRATE) - 1),
	.i2L_busrt15            = 1, //1: CSI TO LCD DMA use burst15, will speed up
	.i2J_busrt15            = 1, //1: CSI TO JPG DMA use burst15, will speed up; stride should aligned 64
	.i2W_busrt15            = 1, //1: CSI TO Wifi DMA use burst15, will speed up; stride should aligned 64

	.uart_baudrate			= USER_UART_BAUDRATE,
	.uart_tx_pos			= HAL_CFG_EN_DBG ? USER_UART_TX_POS:UART0_POS_NONE,
	.uart_rx_pos			= USER_UART_RX_POS,
	.dmaUart_baudrate       = USER_DMAUART_BAUDRATE,
	.dmaUart_tx_pos         = USER_DMAUART_TX_POS,
	.dmaUart_rx_pos         = USER_DMAUART_RX_POS,
	.led_en					= USER_USE_LED,
	.led_valid				= USER_LED_VALID,
	.led_epin               = USER_LED_EPIN,

	.video_dis_rotate		= 0,//1：可以省掉VIDEO ROTATE的buf，节省内存使用；但是对于大屏可能菜单刷新速度会慢一些,也可能出现带宽不足的问题。
								//同时屏的scan_mode只能是 LCD_DISPLAY_ROTATE_0/LCD_DISPLAY_ROTATE_90/LCD_DISPLAY_ROTATE_180/LCD_DISPLAY_ROTATE_270/LCD_DISPLAY_V_MIRROR/LCD_DISPLAY_H_MIRROR
								
	.ui_dis_rotate			= 1,//1：可以省掉UI ROTATE的buf，节省内存使用；但是对于大屏可能菜单刷新速度会慢一些
	.lcd_lzo_mode			= 1, //0:default mem size, 1~7: add n/8 size
	.lcd_ui_frame_reduce    = 0,//配置为 1: 可以节省一个 FTYPE_UI_DISPLAY framebuf，即用2个。配置为0 ： 默认使用3个 FTYPE_UI_DISPLAY framebuf

	.ui_need_softrotate		= 0,
	.lcd_pos				= LCD_MAP_POS,
	.lcd_video_rotate_mode	= LCDSHOW_VIDEO_ROTATE_MORE_MODE,
	.lcd_ui_rotate_mode		= LCDSHOW_UI_ROTATE_MORE_MODE,
	.lcd_ratio_mode			= (LCDSHOW_RATIO_BY_SENSOR == LCD_RATIO_MAKE(0xff, 0xff)) ? LCD_RATIO_MAKE(0, 0) : LCDSHOW_RATIO_CFG,
	.lcd_ratio_mode_cfg		= (LCDSHOW_RATIO_BY_SENSOR == LCD_RATIO_MAKE(0xff, 0xff)) ? LCD_RATIO_MAKE(0, 0) : LCDSHOW_RATIO_CFG,
	.lcd_backlight_epin		= LCD_BACKLIGHT_EPIN,
	.lcd_spi_cs_epin		= LCD_SPI_CS_EPIN,
	.lcd_spi_clk_epin		= LCD_SPI_CLK_EPIN,
	.lcd_spi_data_epin		= LCD_SPI_DAT_EPIN,
	.lcd_mcu_rs_epin		= LCD_MCU_RS_EPIN,
	.lcd_driver_res			= -1,//R_ID_BIN_hx350x_LCD_DRIVER,
	.lcd_first_drop			= FUN_CMOS_SENSOR_FIRST_DROP,
	.lcd_bk_ctrl			= LCD_SREENLIGHT_CTRL,
	.lcd_bk_pwn_timer		= LCD_SREENLIGHT_PWN_TIMER,
	.lcd_bk_pwn_ch			= LCD_SREENLIGHT_PWN_CH,

	
	.cmos_sensor_en			= USER_USE_CMOS_SENSOR,
	.cmos_sensor_pos		= CMOS_SENSOR_POS,
	.cmos_sensor_iocfg      = CMOS_SENSOR_IO_CFG,
	.cmos_sensor_iic_pos	= CMOS_SENSOR_IIC_POS,
	.cmos_sensor_iic_soft_delay		= CMOS_SENSOR_IIC_SOFT_DELAY,
	.cmos_sensor_iic_soft_scl_epin	= CMOS_SENSOR_IIC_SOFT_SCL_EPIN,
	.cmos_sensor_iic_soft_sda_epin	= CMOS_SENSOR_IIC_SOFT_SDA_EPIN,
	.cmos_sensor_iic_baudrate		= CMOS_SENSOR_IIC_BAUDRATE,
	.cmos_sensor_reset_ctrl_en		= CMOS_SENSOR_RESET_CTRL_EN,
	.cmos_sensor_pwdn_ctrl_en		= CMOS_SENSOR_PWDN_CTRL_EN,
	.cmos_sensor_switch_en			= CMOS_SENSOR_SWITCH_EN,
	.cmos_sensor_sel				= CMOS_SENSOR_DEFAULT_SEL,

	.cmos_sensor1_reset_valid		= CMOS_SENSOR1_RESET_VALID,
	.cmos_sensor1_reset_epin		= CMOS_SENSOR1_RESET_EPIN,

	.cmos_sensor1_pwdn_valid		= CMOS_SENSOR1_PWDN_VALID,
	.cmos_sensor1_pwdn_epin			= CMOS_SENSOR1_PWDN_EPIN,

	.cmos_sensor2_reset_valid		= CMOS_SENSOR2_RESET_VALID,
	.cmos_sensor2_reset_epin		= CMOS_SENSOR2_RESET_EPIN,

	.cmos_sensor2_pwdn_valid		= CMOS_SENSOR2_PWDN_VALID,
	.cmos_sensor2_pwdn_epin			= CMOS_SENSOR2_PWDN_EPIN,
	



	.adkey_en				= USER_USE_ADKEY,
	.adkey_pos				= ADKEY_POS,
	.pwrkey_use_adc			= POWERKEY_USE_ADC,
	.pwrkey_valid			= POWERKEY_VALID,
	.adkey_epin				= ADKEY_EPIN,
	.pwrkey_epin			= POWERKEY_EPIN,

	.adkey_num				= ADKEY_NUM,
	.adkey_value_range		= ADKEY_VALUE_RANGE,
	.adkey_use_inner_10k	= ADKEY_USE_INNER_PULLUP_10K,
	.adkey_pullup_resistance= ADKEY_OUT_PULLUP_RESISTANCE,
	.adkey_tab				= {
#if ADKEY_NUM
		{ADKEY_1_RESITANCE, 	ADKEY_1_TYPE, 	ADKEY_1_LONGTYPE, 	ADKEY_1_LONGKEYTIME},
	#if ADKEY_NUM > 1
		{ADKEY_2_RESITANCE, 	ADKEY_2_TYPE, 	ADKEY_2_LONGTYPE, 	ADKEY_2_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 2
		{ADKEY_3_RESITANCE, 	ADKEY_3_TYPE, 	ADKEY_3_LONGTYPE, 	ADKEY_3_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 3
		{ADKEY_4_RESITANCE, 	ADKEY_4_TYPE, 	ADKEY_4_LONGTYPE, 	ADKEY_4_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 4	
		{ADKEY_5_RESITANCE, 	ADKEY_5_TYPE, 	ADKEY_5_LONGTYPE, 	ADKEY_5_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 5		
		{ADKEY_6_RESITANCE, 	ADKEY_6_TYPE, 	ADKEY_6_LONGTYPE, 	ADKEY_6_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 6
		{ADKEY_7_RESITANCE, 	ADKEY_7_TYPE, 	ADKEY_7_LONGTYPE, 	ADKEY_7_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 7
		{ADKEY_8_RESITANCE, 	ADKEY_8_TYPE, 	ADKEY_8_LONGTYPE, 	ADKEY_8_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 8
		{ADKEY_9_RESITANCE, 	ADKEY_9_TYPE, 	ADKEY_9_LONGTYPE, 	ADKEY_9_LONGKEYTIME},
	#endif
	#if ADKEY_NUM > 9
		{ADKEY_10_RESITANCE, 	ADKEY_10_TYPE, 	ADKEY_10_LONGTYPE, 	ADKEY_10_LONGKEYTIME},
	#endif
#endif
	},
	.sdcard_timeout			= (DEV_SDC_TIMEOUT)?((APB_CLK/1000)*DEV_SDC_TIMEOUT):((APB_CLK/1000)*1000),
	.sdcard_en				= USER_USE_SDCARD,
	.sdcard_ctrl_sel		= SDCARD_CTRL,
	.sdcard_pos				= SDCARD_POS,
	.sdcard_bus_width		= SDCARD_BUS_WIDTH,
	.ir_led_en				= USER_USE_IR,
	.ir_led_epin			= IR_LED_EPIN,

	.usb_dev_en				= USER_USE_USB_DEV,
	//USB HOST
	.usb_host_en			= USER_USE_USB_HOST,
	.usb_host_support_cnt	= USER_USE_USB_HOST ? (USB_HOST_SUPPORT_CH > 2 ? 2 : USB_HOST_SUPPORT_CH) : 0,
	.test_pattern			= NONE_TEST_PATTERN,
	.usb_host_ch 			= {
		{
			.ch				= (USER_USE_USB_HOST == 0 || USB_HOST_SUPPORT_CH <= 0) ? (USB_CH_NONE) : (USB_HOST0_CH),
			.pwr_io			= USB_HOST0_POWER_IO,
			.dect_epin 		= USB_HOST0_DET_EPIN,
			.astern_check 	= 0,
		},
		{
			.ch				= (USER_USE_USB_HOST == 0 || USB_HOST_SUPPORT_CH <= 1) ? (USB_CH_NONE) : (USB_HOST1_CH),
			.pwr_io			= USB_HOST1_POWER_IO,
			.dect_epin 		= USB_HOST1_DET_EPIN,
			.astern_check 	= 0,
		},
	},


	.gsensor_en				= USER_USE_GSENSOR,
	.gsensor_iic_pos		= GSENSOR_IIC_POS,
	.battery_en				= USER_USE_BATTERY,
	.battery_pos			= BATTERY_ADC_CH,
	.battery_up_res			= BATTERY_UP_RESITANCE,
	.battery_down_res		= BATTERY_DOWN_RESITANCE,
	//spi1
	.spi1_baudrate          = SPI1_BAURATE,
	.spi1_pos				= SPI1_POS,
	.spi1_mode				= SPI1_MODE,
	.spi1_busmode			= SPI1_BUS_MODE,
	.spi1_clk_idle			= SPI1_CLK_IDLE,
	.spi1_sample_edge		= SPI1_SAMPLE_EDGE,
	
	.boot_uart_en			= BOOT_UART_DEBG,

	.sensor_filter_en       = FUN_SENSOR_FILTER_EN,
	.sensor_filter_type		= FUN_SENSOR_FILTER_DEAULT,
	.sensor_ratio_cfg		= LCDSHOW_RATIO_BY_SENSOR,

	// touchpanel
	.tp_en					= TOUCHPANEL_EN,
	.tp_reset_en			= TOUCHPANEL_RESET_EN,
	.tp_reset_valid			= TOUCHPANEL_RESET_VALID,
	.tp_iic_delay			= (APB_CLK/TOUCHPANEL_IIC_BAUDRATE)/(30),
	.tp_reset_epin			= TOUCHPANEL_RESET_EPIN,
	.tp_iic_scl_epin		= TOUCHPANEL_IIC_SCL_EPIN,
	.tp_iic_sda_epin		= TOUCHPANEL_IIC_SDA_EPIN,

};

PSRAM_DATA_SECTION 
USER_HARDWARE_SETUP_T user_hardware_setup = {
#if ((LCD_TAG_SELECT != LCD_DRIVER_TEST) && (LCD_ALT_TAG_SELECT != LCD_ALT_NONE))
	.lcd_switch_en                 = LCD_SWITCH_EN,
	.lcd_cur_sel                   = LCD_DEFAULT_SEL,
#else
	.lcd_switch_en                 = 0,
	.lcd_cur_sel                   = 0,
#endif
	.lcd_pos                       = {LCD_MAP_POS,             LCD_ALT_MAP_POS},
	.lcd_cs_valid                  = {LCD_CS_VALID,            LCD_ALT_CS_VALID},
	.lcd_cs_epin                   = {LCD_CS_EPIN,             LCD_ALT_CS_EPIN},
	.lcd_backlight_epin            = {LCD_BACKLIGHT_EPIN,      LCD_ALT_BACKLIGHT_EPIN},
	.lcd_spi_cs_epin               = {LCD_SPI_CS_EPIN,         LCD_ALT_SPI_CS_EPIN},
	.lcd_spi_clk_epin              = {LCD_SPI_CLK_EPIN,        LCD_ALT_SPI_CLK_EPIN},
	.lcd_spi_data_epin             = {LCD_SPI_DAT_EPIN,        LCD_ALT_SPI_DAT_EPIN},
	.lcd_mcu_rs_epin               = {LCD_MCU_RS_EPIN,         LCD_ALT_MCU_RS_EPIN},
	.lcd_bk_ctrl                   = {LCD_SREENLIGHT_CTRL,     LCD_ALT_SREENLIGHT_CTRL},
	.lcd_bk_pwn_timer              = {LCD_SREENLIGHT_PWN_TIMER,LCD_ALT_SREENLIGHT_PWN_TIMER},
	.lcd_bk_pwn_ch                 = {LCD_SREENLIGHT_PWN_CH,   LCD_ALT_SREENLIGHT_PWN_CH}, 

};